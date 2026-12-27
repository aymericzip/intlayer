---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "ngx-translate से Intlayer पर माइग्रेट करें"
description: "Angular ऐप को चरण-दर-चरण ngx-translate से Intlayer पर माइग्रेट करें। compat adapter @intlayer/ngx-translate के साथ translate pipe, translate directive और TranslateService काम करते रहते हैं।"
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
    changes: "`syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.12.0
    date: 2026-12-11
    changes: "कस्टम esbuild बिल्डर की जगह angular-intlayer बिल्डर्स का उपयोग"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# ngx-translate से Intlayer पर माइग्रेट करें

## ngx-translate से Intlayer पर क्यों जाएँ?

<AccordionGroup>
<Accordion header="HTTP loader की ज़रूरत नहीं">

ngx-translate रनटाइम पर `TranslateHttpLoader` के ज़रिए locale फ़ाइलें लाता है, जिससे पहला रेंडर देर से होता है। Intlayer build के समय डिक्शनरी कंपाइल करता है, इसलिए ट्रांसलेशन तुरंत उपलब्ध होते हैं।

</Accordion>
<Accordion header="मेंटेनेबिलिटी">

`useIntlayer` के साथ keys आपकी डिक्शनरी के हिसाब से **टाइप्ड** होती हैं: अमान्य key build के समय फ़ेल होती है। compat pipe और service सादी string keys लेते हैं। कंटेंट को उसे इस्तेमाल करने वाले कॉम्पोनेंट्स के पास रखा जा सकता है।

</Accordion>
<Accordion header="AI एजेंट">

कॉम्पोनेंट्स के पास रखा कंटेंट LLMs के लिए **ज़रूरी कॉन्टेक्स्ट कम करता है**। Intlayer में छूटे हुए ट्रांसलेशन जाँचने के लिए **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**, **[MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)** और **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)** शामिल हैं।

</Accordion>
<Accordion header="ऑटोमेशन">

अपनी पसंद के LLM से CI/CD पाइपलाइन में छूटे हुए मैसेज ट्रांसलेट करें, या [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) के साथ बैकग्राउंड में।

</Accordion>
<Accordion header="नॉन-डेवलपर्स के साथ स्केल करना">

Intlayer एक self-hosted **[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)** और **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)** देता है, ताकि ट्रांसलेटर और कॉपीराइटर रियल-टाइम में कंटेंट एडिट कर सकें।

</Accordion>
</AccordionGroup>

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md) पढ़ें।

## माइग्रेशन रणनीतियाँ

1. **Compat adapter (मौजूदा ऐप्स के लिए सुझाया गया)**: `@intlayer/ngx-translate` इंस्टॉल करें। यह `@ngx-translate/core` जैसा ही API (`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`) एक्सपोज़ करता है और मैसेज Intlayer डिक्शनरी से देता है। आपके टेम्पलेट बिना बदलाव के रहते हैं।
2. **पूरा माइग्रेशन**: ngx-translate कॉल्स को धीरे-धीरे `angular-intlayer` के `useIntlayer` और कॉम्पोनेंट्स के पास रखी `.content.ts` फ़ाइलों से बदलें।

## विषय सूची

<TOC/>

## क्विक माइग्रेशन

<Steps>
<Step number={1} title="`intlayer init` के साथ क्विक सेटअप">

अपने प्रोजेक्ट के रूट में `init` कमांड चलाएँ:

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

यह `@ngx-translate/core` को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/ngx-translate` adapter इंस्टॉल करता है
- `@ngx-translate/core` को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- `angular.json` के `build`, `serve` और `test` टार्गेट को ngx-translate प्लगइन के साथ Intlayer बिल्डर्स पर सेट करता है
- आपके routes, providers और layouts को नहीं छूता

`--interactive` के साथ, आप वैकल्पिक टूल भी जोड़ सकते हैं: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो चरण 2 से 4 पूरे हो चुके हैं: बनी हुई फ़ाइलें जाँचें, फिर चरण 5 पर जाएँ।

</Step>
<Step number={2} title="Intlayer पैकेज इंस्टॉल करें">

Intlayer पैकेज और compat adapter इंस्टॉल करें:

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

> `@ngx-translate/core` इंस्टॉल रहने दें: यह TypeScript टाइप्स देता है। `@ngx-translate/http-loader` हटाया जा सकता है।

</Step>
<Step number={3} title="Intlayer कॉन्फ़िगर करें">

एक content rule को अपनी मौजूदा translation फ़ाइलों की ओर इंगित करें। हर namespace के लिए एक फ़ाइल (`src/i18n/en/home.json`) होने पर, हर फ़ाइल एक dictionary बन जाती है:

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

> `'home.title' | translate` डिक्शनरी `home` के `title` फ़ील्ड पर रिज़ॉल्व होता है। अगर आप हर locale के लिए एक फ़ाइल (`src/assets/i18n/en.json`) में नेस्टेड keys इस्तेमाल करते हैं, तो इसकी जगह ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` और `splitKeys: true` इस्तेमाल करें: हर टॉप-लेवल key एक डिक्शनरी बन जाती है।

</Step>
<Step number={4} title="ngx-translate प्लगइन सेट अप करें">

यह प्लगइन Intlayer build चलाता है और `@ngx-translate/core` को `@intlayer/ngx-translate` पर रिज़ॉल्व करता है, सोर्स फ़ाइलों में कोई बदलाव नहीं चाहिए।

<Tabs>

<Tab label="Intlayer बिल्डर्स" value="intlayer-builders">

`angular.json` में, `build`, `serve` और `test` टार्गेट को Intlayer बिल्डर्स पर सेट करें, और `plugins` विकल्प के ज़रिए ngx-translate प्लगइन लोड करें:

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

<Tab label="कस्टम esbuild बिल्डर" value="custom-esbuild">

पहले से कोई कस्टम esbuild बिल्डर इस्तेमाल कर रहे हैं (`@angular-builders/custom-esbuild`, Nx)? उसे रखें और उसके esbuild प्लगइन्स में यह प्लगइन जोड़ें:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

फिर इस फ़ाइल को `angular.json` के `build` टार्गेट में सूचीबद्ध करें:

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

`angular-intlayer:unit-test` बिल्डर `build` टार्गेट के प्लगइन्स पढ़ता है, और टेस्ट पूरे होते ही `ng test --watch=false` बंद हो जाता है।

</Tab>

<Tab label="Vite (Analog)" value="vite">

`vite.config.ts` में `analog()` के साथ Vite प्लगइन जोड़ें:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

यह `vite-intlayer` के `intlayer()` प्लगइन वाले ही विकल्प लेता है।

</Tab>

</Tabs>

</Step>
<Step number={5} title="HTTP loader हटाएँ">

`provideTranslateService()` रखें, लेकिन `loader` विकल्प हटा दें: मैसेज Intlayer डिक्शनरी से आते हैं।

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

> `TranslateHttpLoader` और `@ngx-translate/http-loader` हटाए जा सकते हैं।

</Step>
</Steps>

आपके टेम्पलेट और सर्विसेज़ बिना बदलाव के काम करते रहते हैं:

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

## पूरा माइग्रेशन

<Steps>
<Step number={6} title="imports का स्पष्ट नाम बदलना (वैकल्पिक)" isOptional={true}>

esbuild प्लगइन पहले से aliasing संभालता है। डिपेंडेंसी को स्पष्ट करने के लिए:

| पहले                                                             | बाद में                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="कंटेंट को .content.ts फ़ाइलों में ले जाएँ" isOptional={true}>

नए कॉम्पोनेंट्स मौजूदा ngx-translate कॉल्स के साथ-साथ नेटिव Intlayer कंटेंट इस्तेमाल कर सकते हैं। `app.config.ts` में `provideTranslateService()` के साथ `angular-intlayer` का `provideIntlayer()` रजिस्टर करें, फिर:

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
<Step number={8} title="AI-आधारित ट्रांसलेशन चालू करें" isOptional={true}>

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

भरे गए ट्रांसलेशन आपकी JSON फ़ाइलों में वापस लिखे जाते हैं। AI कॉन्फ़िगरेशन के लिए [CLI डॉक्यूमेंटेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

</Step>
</Steps>

## माइग्रेशन के बाद आप क्या हटा सकते हैं

| फ़ाइल / पैटर्न                                              | अब ज़रूरत क्यों नहीं                       |
| -------------------------------------------------------- | ------------------------------------- |
| `TranslateHttpLoader` / कस्टम loaders                     | डिक्शनरी Intlayer कंपाइल और लोड करता है। |
| `@ngx-translate/http-loader`                             | रनटाइम पर ट्रांसलेशन फ़ाइलें नहीं लाई जातीं।  |
| `provideHttpClient()` (अगर सिर्फ़ ट्रांसलेशन के लिए इस्तेमाल हो) | वही कारण।                             |

## TypeScript कॉन्फ़िगर करें

जनरेट किए गए टाइप्स को अपनी `tsconfig.json` में शामिल करें:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git कॉन्फ़िगरेशन

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="ngx-translate से migrate करने के बाद भी मेरा Angular app पुराने translations क्यों दिखाता है?">

`provideTranslateService()` में बचा हुआ कोई `loader` खोजें। जो loader आप रखते हैं वह अब भी चलता है, और उसके translations Intlayer dictionaries से ऊपर प्राथमिकता पाते हैं। `loader` option और `TranslateHttpLoader` हटा दें, ताकि आपका content rule जो files पढ़ता है वही एकमात्र source बन जाए।

</Question>

<Question title="क्या ngx-translate से migrate करने के लिए Angular builder बदलना पड़ता है?">

standard `@angular/build` builders के साथ, हाँ: `angular-intlayer` builders पर switch करें और `plugins` में `@intlayer/ngx-translate/esbuild` pass करें। custom esbuild builder बना रह सकता है, आपको सिर्फ़ उसमें plugin जोड़ना है। Analog और दूसरे Vite setups इसकी जगह `ngxTranslate()` इस्तेमाल करते हैं।

</Question>

</FAQ>

## Go Further

- [ngx-translate compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/ngx-translate.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)
- [Angular के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_angular_21.md)
- [Intlayer विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
