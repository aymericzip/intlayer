---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Uygulamanızı çevirmek için eksiksiz kılavuz"
description: "Storybook'ta Intlayer kurulumu: çok dilli story decorator'ları ve locale değişimi, uygulamanızla aynı tipli içerikle."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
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
    changes: "`contentDir` ve `compiler.output` yerine içerik kurallarını kullanın"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımını doğrudan özellik erişimine güncelle"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Storybook ile Intlayer

## İçindekiler

<TOC/>

## Neden alternatifler yerine Intlayer?

`storybook-react-i18next` veya `i18next` ile karşılaştırıldığında Intlayer şu optimizasyonlarla gelir:

<AccordionGroup>
<Accordion header="Tam Storybook kapsamı">

**Çok dilli story dekoratörleri**, **dil değiştirme** ve uluslararasılaştırmayı (i18n) tüm tasarım sisteminde ölçeklendirmek için gerekenler.

</Accordion>
<Accordion header="Bundle boyutu">

Sayfalar devasa JSON dosyaları yerine yalnızca ihtiyaç duydukları içeriği yükler; bu da **bundle ve sayfa boyutlarını azaltmaya** yardımcı olur.

</Accordion>
<Accordion header="Sürdürülebilirlik">

İçerik özellik bazında ayrılır ve bu, büyük uygulamaların **bakımını kolaylaştırır**: tüm içerik codebase'inizi gözden geçirmeden bir özellik klasörünü çoğaltın veya silin. İçerik ayrıca **tamamen tiplidir**.

</Accordion>
<Accordion header="Yapay Zeka Temsilcisi">

Bileşenlerin yanında duran içerik, bir Büyük Dil Modelinin (LLM) **ihtiyaç duyduğu bağlamı azaltır**. Eksik çevirileri test eden bir **CLI** ile **LSP**, **MCP** ve **agent skills**, AI ajanları için geliştirici deneyimini (DX) kolaylaştırır.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)

</Accordion>
<Accordion header="Otomasyon">

Seçtiğiniz LLM ile, maliyeti AI sağlayıcınıza ait olacak şekilde CI/CD hattınızda çeviri yapın. Bir **derleyici** içerik çıkarmayı otomatikleştirir, Intlayer Studio ise **arka planda çeviri yapmaya** yardımcı olur.

- [web platformu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Performans">

Bileşenlere bağlanan devasa JSON dosyaları performansa ve tepkiselliğe zarar verebilir. Intlayer içerik yüklemeyi derleme sırasında optimize eder.

</Accordion>
<Accordion header="Non-dev ekiplerle ölçeklendirme">

**Kendi sunucunuzda barındırılan görsel düzenleyici** ve **Intlayer Studio**, çevirmenlerin, metin yazarlarının ve ekip arkadaşlarınızın çok dilli içeriği sizinle birlikte **gerçek zamanlı** yönetmesini sağlar. İçerik yerel olarak ve/veya uzakta depolanabilir.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Neden Storybook ile Intlayer Kullanmalısınız?

Storybook, UI bileşenlerini izole biçimde geliştirmek ve belgelemek için kullanılır. Intlayer ile şunları yapabilirsiniz:

- Araç çubuğundaki bir değiştiriciyle **her dili** tuvalde **önizleyin**.
- **Eksik çevirileri** üretime çıkmadan **yakalayın**.
- **Çok dilli bileşenleri** sabit kodlanmış string'ler yerine tip güvenli içerikle **belgeleyin**.

## Adım Adım Kurulum

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Bağımlılıkları Yükleyin">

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

| Paket            | Rol                                                          |
| ---------------- | ------------------------------------------------------------ |
| `intlayer`       | Çekirdek - yapılandırma, içerik derleme, CLI                 |
| `react-intlayer` | React bağlamaları - `IntlayerProvider`, `useIntlayer` hook   |
| `vite-intlayer`  | Vite eklentisi - içerik bildirim dosyalarını izler ve derler |

</Step>
<Step number={2} title="Bir Intlayer Yapılandırması Oluşturun">

Projenizin (veya tasarım sistemi paketinizin) kök dizininde `intlayer.config.ts` oluşturun:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // gerektiğinde daha fazla dil ekleyin
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // İsteğe bağlı: *.content.ts dosyalarını yalnızca ./src altında ara
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Tüm seçenekler yapılandırma referansındadır.

- [yapılandırma referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Step>
<Step number={3} title="Storybook'a Vite Eklentisini Ekleyin">

Storybook'un Vite yapılandırmasını `viteFinal` kancasıyla `intlayer()` eklentisini ekleyerek genişletin:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …diğer eklentiler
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

`intlayer()`, `*.content.ts` dosyalarınızı izler ve değiştiklerinde sözlükleri yeniden oluşturur.

</Step>
<Step number={4} title="`IntlayerProvider` Dekoratörünü ve Bir Yerel Araç Çubuğunu Ekleyin">

`preview` dosyasında her hikayeyi `IntlayerProvider` ile sarmalayın ve araç çubuğuna bir dil değiştirici ekleyin:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Her hikayeyi IntlayerProvider içinde sarmalayın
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

  // Storybook araç çubuğunda bir dil değiştirici gösterin
  globalTypes: {
    locale: {
      description: "Aktif dil",
      defaultValue: "en",
      toolbar: {
        title: "Dil",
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

> `locale` değerleri, `intlayer.config.ts` dosyanızda bildirilen dillerle eşleşmelidir.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Bağımlılıkları Yükleyin">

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
<Step number={2} title="Bir Intlayer Yapılandırması Oluşturun">

Projenizin kök dizinine `intlayer.config.ts` dosyasını oluşturun:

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
<Step number={3} title="Storybook'un Webpack'ini Yapılandırın">

Webpack builder kullanırken (örneğin `@storybook/react-webpack5`) Intlayer eklentisini `webpackFinal` aracılığıyla ekleyin:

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
<Step number={4} title="`IntlayerProvider` Dekoratörünü ve Bir Yerel Araç Çubuğunu Ekleyin">

Aynı dekoratörü ve dil global'ini `.storybook/preview.tsx` dosyasına ekleyin:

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
      description: "Aktif dil",
      defaultValue: "en",
      toolbar: {
        title: "Dil",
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

## İçerik Bildirme

Her bileşenin yanına bir `*.content.ts` dosyası oluşturun. Intlayer onu derleme sırasında algılar.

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

> Diğer formatlar ve özellikler içerik bildirimi dokümantasyonundadır.

- [içerik bildirimi dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

## Bir Bileşende `useIntlayer` Kullanımı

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
      Kopyala
    </button>
  );
};
```

`useIntlayer`, en yakın `IntlayerProvider`'ın dilindeki sözlüğü döndürür. Araç çubuğunda dili değiştirmek hikayeyi o çeviriyle yeniden render eder.

## Uluslararasılaştırılmış Bileşenler İçin Hikayeler Yazma

Dekoratör hazır olduğunda hikayelerde değişiklik gerekmez. Araç çubuğu tüm tuvalin dilini belirler:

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

/** Varsayılan hikaye - çevirileri önizlemek için araç çubuğunda dili değiştirin. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Butonu bir kod bloğu içinde oluşturur; yaygın bir gerçek dünya kullanım durumu. */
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

> Hikayeler araç çubuğunun `locale` global'ini devralır; böylece hikaye koduna dokunmadan her dili kontrol edebilirsiniz.

## Hikayelerde Çevirileri Test Etme

Belirli bir dil için render edilen çevrilmiş metni doğrulamak üzere Storybook'un `play` işlevlerini kullanın:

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

    // Butonun boş olmayan erişilebilir bir adı olduğunu doğrulayın
    await expect(button).toHaveAccessibleName();
    // Butonun devre dışı olmadığını doğrulayın
    await expect(button).not.toBeDisabled();
    // Klavye erişilebilirliğini doğrulayın
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Storybook'ta Arapça gibi sağdan sola diller nasıl önizlenir?">

Locale'i `intlayer.config.ts`'e ve toolbar `items`'a ekleyin, ardından decorator'ınızda metin yönünü `getHTMLTextDir` ile ayarlayın:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Storybook'ta çevirilerim neden görünmüyor?">

Intlayer plugin'inin `viteFinal` veya `webpackFinal` içine eklendiğini kontrol edin. Ardından `*.content.*` dosyalarınızın `intlayer.config.ts`'teki `content` desenine (bu rehberde `/src/**`) uyduğunu ve her toolbar değerinin bildirilmiş bir locale olduğunu doğrulayın. Story'ler ayrıca `IntlayerProvider` decorator'ına ihtiyaç duyar.

</Question>

<Question title="Çevrilmiş içeriği uygulamam ile design system Storybook'um arasında paylaşabilir miyim?">

Evet. Her bileşen içeriğini yanındaki bir `.content.ts` dosyasında tutar ve Storybook onu uygulamayla aynı `useIntlayer` hook'u ile okur. Story'lerin çevirilerin kopyasına ihtiyacı yoktur: toolbar locale'i `IntlayerProvider`'a verir ve bileşen eşleşen metinle yeniden render edilir. Monorepo'da `intlayer.config.ts`'i design system paketine koyun.

</Question>

</FAQ>

## Ek Kaynaklar

- [Intlayer yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [İçerik bildirimi dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)
- [Intlayer CLI dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [Storybook dokümantasyonu](https://storybook.js.org/docs)
