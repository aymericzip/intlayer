---
createdAt: 2026-03-23
updatedAt: 2026-12-23
priority: 9
title: "Vite + Vanilla JS i18n: पूरी अनुवाद गाइड"
description: "बिना फ़्रेमवर्क वाले Vite ऐप में Intlayer सेट करें: DOM का अनुवाद करें, लोकेल बदलें और .content फ़ाइलों में टाइप्ड कंटेंट रखें।"
keywords:
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - Vite
  - Vanilla JS
  - JavaScript
  - TypeScript
  - HTML
slugs:
  - doc
  - environment
  - vite-and-vanilla
applicationTemplate: https://github.com/aymericzip/intlayer-vite-vanilla-template
applicationShowcase: https://vite-vanilla.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Render Markdown with `toHTML()` and import the markdown API from `vanilla-intlayer/markdown`। `contentDir` और `compiler.output` के बजाय content rules का उपयोग करें"
  - version: 9.12.0
    date: 2026-12-12
    changes: "स्थानीयकृत लिंक और नेविगेशन के लिए `localize` का उपयोग"
  - version: 8.9.0
    date: 2026-05-04
    changes: "सॉलिड useIntlayer API उपयोग को सीधे प्रॉपर्टी एक्सेस में अपडेट करें"
  - version: 8.4.10
    date: 2026-03-23
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# Intlayer का उपयोग करके अपने Vite और Vanilla JS वेबसाइट का अनुवाद करें

<Tabs defaultTab="code">
  <Tab label="कोड" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vite-vanilla-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="डेमो" value="demo">

<iframe
  src="https://vite-vanilla.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="डेमो - intlayer-vite-vanilla-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## विषय सूची

<TOC/>

## विकल्पों पर इन्टलेयर क्यों?

Intlayer `i18next` या `i18n.js` से क्या अलग करता है:

<AccordionGroup>
<Accordion header="Full Vite coverage">

**Framework से स्वतंत्र content management**, **TypeScript support** और Vite app में internationalization (i18n) को scale करने के लिए ज़रूरी सब कुछ।

</Accordion>
<Accordion header="Bundle size">

पेज सिर्फ़ वही content लोड करता है जो उसके components इस्तेमाल करते हैं, पूरी JSON फ़ाइल नहीं।

</Accordion>
<Accordion header="रखरखाव">

हर फ़ीचर अपना content अपने ही फ़ोल्डर में रखता है। फ़ोल्डर को duplicate या delete करें, अनुवाद भी साथ जाते हैं। Content typed है: गलत key type error के रूप में दिखती है।

</Accordion>
<Accordion header="AI Agent">

आपके agent को component और उसका टेक्स्ट साथ-साथ मिलते हैं, इसलिए उसे कम context चाहिए। CLI छूटे हुए अनुवाद जाँचता है, और ये टूल agent को docs और commands देते हैं:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)

</Accordion>
<Accordion header="स्वचालन">

`intlayer fill` छूटे हुए content का अनुवाद आपके चुने हुए LLM से करता है, आपके CI/CD में भी: आप सिर्फ़ अपने AI provider को भुगतान करते हैं। Compiler आपके components का टेक्स्ट निकालता है, और Intlayer Studio background में अनुवाद करता है:

- [वेब प्लेटफ़ॉर्म](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Components से जुड़ी बड़ी JSON फ़ाइलें loading और re-render को धीमा कर सकती हैं। Intlayer content को build के समय तैयार करता है।

</Accordion>
<Accordion header="किसी भी देव के साथ स्केलिंग">

अनुवादक और copywriters टेक्स्ट को विज़ुअल एडिटर में बदलते हैं, जिसे आप खुद host कर सकते हैं, या Intlayer Studio में। Content आपके repository में, remote, या दोनों जगह रखा जा सकता है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Vite और Vanilla JS एप्लिकेशन में Intlayer सेट करने के लिए चरण-दर-चरण मार्गदर्शिका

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

यह आपके फ्रेमवर्क और पैकेज मैनेजर को पहचानता है, फिर:

- आपके stack के लिए Intlayer पैकेज इंस्टॉल करता है
- `intlayer.config.ts` कॉन्फ़िगरेशन फ़ाइल बनाता है
- Intlayer टाइप्स को `tsconfig.json` में और `.intlayer` को `.gitignore` में जोड़ता है
- `vite.config.ts` में `intlayer()` प्लगइन जोड़ता है
- अगर आपका प्रोजेक्ट ESLint, oxlint या Prettier इस्तेमाल करता है, तो Intlayer के lint और Prettier प्लगइन रजिस्टर करता है

`--interactive` के साथ, यह यह भी पूछता है कि locale आपके URLs में कैसे दिखे और आप अपना कंटेंट कैसे डिक्लेयर करते हैं, फिर आपको वैकल्पिक टूल जोड़ने देता है: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है। सभी विकल्पों और सब-कमांड के लिए [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो चरण 2 से 4 तक पूरे हो चुके हैं: बनी हुई फ़ाइलें जाँचें और `intlayer.config.ts` में अपने locales जोड़ें, फिर चरण 5 पर जाएँ।

</Step>
<Step number={2} title="Intlayer पैकेज इंस्टॉल करें">

अपने पैकेज मैनेजर से पैकेज इंस्टॉल करें:

```bash packageManager="npm"
npm install intlayer vanilla-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer vanilla-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer vanilla-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer vanilla-intlayer
bun add vite-intlayer --dev
```

- **intlayer**
  मुख्य पैकेज जो कॉन्फ़िगरेशन प्रबंधन, अनुवाद, [सामग्री घोषणा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md), ट्रांसपाइलेशन और [CLI कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) के लिए अंतर्राष्ट्रीयकरण उपकरण प्रदान करता है।

- **vanilla-intlayer**
  पैकेज जो Intlayer को शुद्ध JavaScript / TypeScript अनुप्रयोगों के साथ एकीकृत करता है। यह एक पब/सब सिंगलटन (`IntlayerClient`) और कॉलबैक-आधारित सहायक (`useIntlayer`, `useLocale`, आदि) प्रदान करता है ताकि आपके ऐप का कोई भी हिस्सा बिना किसी UI फ्रेमवर्क पर निर्भर हुए लोकेल परिवर्तनों पर प्रतिक्रिया कर सके।

- **vite-intlayer**
  Intlayer को [Vite बंडलर](https://vite.dev/guide/why.html#why-bundle-for-production) के साथ एकीकृत करने के लिए Vite प्लगइन शामिल है, साथ ही उपयोगकर्ता के पसंदीदा लोकेल का पता लगाने, कुकीज़ प्रबंधित करने और URL पुनर्निर्देशन को संभालने के लिए मिडलवेयर भी शामिल है।

</Step>
<Step number={3} title="अपने प्रोजेक्ट का कॉन्फ़िगरेशन">

### आर्किटेक्चर

इस आर्किटेक्चर में, `vanilla-intlayer` या कोर `intlayer` अनुवाद प्रबंधित करने और DOM सामग्री को गतिशील रूप से अपडेट करने के लिए JavaScript API प्रदान करता है। सामग्री घोषणाएं `src/` में रहती हैं।

```bash
.
├── src
│   ├── app.content.ts
│   ├── app.ts
│   ├── counter.ts
│   ├── localized-links.ts
│   ├── locale-switcher.ts
│   ├── main.ts                       # Main script using vanilla-intlayer
│   ├── navigate.ts
│   └── style.css
├── generate-seo.mjs
├── index.html
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### कॉन्फ़िगरेशन

अपने एप्लिकेशन की भाषाओं को कॉन्फ़िगर करने के लिए एक कॉन्फ़िगरेशन फ़ाइल बनाएँ:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // आपके अन्य लोकेल
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> इस कॉन्फ़िगरेशन फ़ाइल के माध्यम से, आप स्थानीयकृत URL, मिडलवेयर पुनर्निर्देशन, कुकी नाम, अपनी सामग्री घोषणाओं का स्थान और विस्तार सेट कर सकते हैं, कंसोल में Intlayer लॉग को अक्षम कर सकते हैं, और बहुत कुछ। उपलब्ध मापदंडों की पूरी सूची के लिए, [कॉन्फ़िगरेशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [कॉन्फ़िगरेशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Step>
<Step number={4} title="अपने Vite कॉन्फ़िगरेशन में Intlayer एकीकृत करें">

अपने कॉन्फ़िगरेशन में intlayer प्लगइन जोड़ें।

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

> `intlayer()` Vite प्लगइन का उपयोग Intlayer को Vite के साथ एकीकृत करने के लिए किया जाता है। यह सामग्री घोषणा फ़ाइलों के निर्माण को सुनिश्चित करता है और विकास मोड में उनकी निगरानी करता है। यह Vite एप्लिकेशन के भीतर Intlayer वातावरण चर को परिभाषित करता है। इसके अतिरिक्त, यह प्रदर्शन को अनुकूलित करने के लिए उपनाम (aliases) प्रदान करता है।

</Step>
<Step number={5} title="अपने एंट्री पॉइंट में Intlayer बूटस्ट्रैप करें">

किसी भी सामग्री को रेंडर करने से **पहले** `installIntlayer()` को कॉल करें ताकि वैश्विक लोकेल सिंगलटन तैयार हो जाए।

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer } from "vanilla-intlayer";

// किसी भी i18n सामग्री को रेंडर करने से पहले कॉल किया जाना चाहिए।
installIntlayer();

// अपने ऐप मॉड्यूल आयात करें और चलाएं।
await import("./app.js");
```

यदि आप `md()` सामग्री घोषणाओं (Markdown) का भी उपयोग करते हैं, तो मार्कडाउन रेंडरर भी स्थापित करें:

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer } from "vanilla-intlayer";
import { installIntlayerMarkdown } from "vanilla-intlayer/markdown";

installIntlayer();
installIntlayerMarkdown();

await import("./app.js");
```

</Step>
<Step number={6} title="अपनी सामग्री की घोषणा करें">

अनुवादों को संग्रहीत करने के लिए सामग्री घोषणाएं बनाएं और प्रबंधित करें:

```typescript fileName="src/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "Vite + Vanilla",

    viteLogoLabel: t({
      en: "Vite Logo",
      fr: "Logo Vite",
      es: "Logo Vite",
    }),

    count: insert(
      t({
        en: "count is {{count}}",
        fr: "le compte est {{count}}",
        es: "el recuento es {{count}}",
      })
    ),

    readTheDocs: t({
      en: "Click on the Vite logo to learn more",
      fr: "Cliquez sur le logo Vite pour en savoir plus",
      es: "अधिक जानने के लिए Vite लोगो पर क्लिक करें",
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
    "title": "Vite + Vanilla",
    "viteLogoLabel": {
      "$t": {
        "en": "Vite Logo",
        "fr": "Logo Vite",
        "es": "Logo Vite"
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
        "en": "Click on the Vite logo to learn more",
        "fr": "Cliquez sur le logo Vite pour en savoir plus",
        "es": "अधिक जानने के लिए Vite लोगो पर क्लिक करें"
      }
    }
  }
}
```

> आपके content declarations आपके एप्लिकेशन में कहीं भी परिभाषित हो सकते हैं: प्रोजेक्ट की सभी `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` फ़ाइलें पढ़ी जाती हैं। उन्हें कहाँ खोजा जाए यह सीमित करने के लिए, [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) का उपयोग करें।
>
> अधिक विवरण के लिए, [सामग्र घोषणा दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) देखें।

- [सामग्र घोषणा दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

</Step>
<Step number={7} title="अपने JavaScript में Intlayer का उपयोग करें">

`vanilla-intlayer`, `react-intlayer` सरफेस API को प्रतिबिंबित करता है: `useIntlayer(key, locale?)` सीधे अनुवादित सामग्री लौटाता है। लोकेल परिवर्तनों की सदस्यता लेने के लिए परिणाम पर `.onChange()` को चेन करें - React री-रेंडर के स्पष्ट समकक्ष।

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

// वर्तमान लोकेल के लिए प्रारंभिक सामग्री प्राप्त करें।
// जब भी लोकेल बदलता है, सूचित होने के लिए .onChange() को चेन करें।
const content = useIntlayer("app").onChange((newContent) => {
  // केवल प्रभावित DOM नोड्स को फिर से रेंडर या पैच करें
  document.querySelector<HTMLHeadingElement>("h1")!.textContent = String(
    newContent.title
  );
  document.querySelector<HTMLParagraphElement>(".read-the-docs")!.textContent =
    String(newContent.readTheDocs);
});

// प्रारंभिक रेंडर
document.querySelector<HTMLHeadingElement>("h1")!.textContent = String(
  content.title
);
document.querySelector<HTMLParagraphElement>(".read-the-docs")!.textContent =
  String(content.readTheDocs);
```

> लीफ मानों को `String()` में लपेटकर उन्हें स्ट्रिंग के रूप में एक्सेस करें, जो नोड की `toString()` विधि को कॉल करता है और अनुवादित टेक्स्ट लौटाता है।
>
> जब आपको नेटिव HTML विशेषता (जैसे `alt`, `aria-label`) के लिए मान की आवश्यकता हो, तो सीधे `.value` का उपयोग करें:
>
> ```typescript
> img.alt = content.viteLogoLabel.value;
> ```
>
> विज़ुअल एडिटर में टेक्स्ट को एडिट करने योग्य रखने के लिए, उसका `toHTML()` `innerHTML` से डालें: escape किया गया टेक्स्ट, जो एडिटर के iframe के अंदर एडिटर selector में लिपटा होता है।
>
> ```typescript
> title.innerHTML = content.title.toHTML();
> ```

</Step>
<Step number={8} title="अपनी सामग्री की भाषा बदलें" isOptional={true}>

अपनी सामग्री की भाषा बदलने के लिए, `useLocale` द्वारा प्रदान किए गए `setLocale` फ़ंक्शन का उपयोग करें।

```typescript fileName="src/locale-switcher.ts" codeFormat="typescript"
import { getLocaleName } from "intlayer";
import { useLocale } from "vanilla-intlayer";

export function setupLocaleSwitcher(container: HTMLElement): () => void {
  const { locale, availableLocales, setLocale, subscribe } = useLocale();

  const select = document.createElement("select");
  select.setAttribute("aria-label", "Language");

  const render = (currentLocale: string) => {
    select.innerHTML = availableLocales
      .map(
        (loc) =>
          `<option value="${loc}"${loc === currentLocale ? " selected" : ""}>
            ${getLocaleName(loc)}
          </option>`
      )
      .join("");
  };

  render(locale);
  container.appendChild(select);

  select.addEventListener("change", () => setLocale(select.value as any));

  // जब लोकेल कहीं और से बदलता है तो ड्रॉपडाउन को सिंक में रखें
  return subscribe((newLocale) => render(newLocale));
}
```

</Step>
<Step number={9} title="मार्कडाउन और HTML सामग्री रेंडर करें" isOptional={true}>

Intlayer `md()` और `html()` सामग्री घोषणाओं का समर्थन करता है। Vanilla JS में, संकलित आउटपुट `innerHTML` के माध्यम से कच्चे HTML के रूप में डाला जाता है।

```typescript fileName="src/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { md, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    // ...
    editNote: md(
      t({
        en: "Edit `src/main.ts` and save to test **HMR**",
        fr: "Modifiez `src/main.ts` et enregistrez pour tester **HMR**",
        es: "Edite `src/main.ts` y guarde para probar **HMR**",
      })
    ),
  },
} satisfies Dictionary;

export default appContent;
```

HTML संकलित करें और डालें:

```typescript fileName="src/main.ts" codeFormat="typescript"
import { useIntlayer } from "vanilla-intlayer";
import { installIntlayerMarkdown } from "vanilla-intlayer/markdown";

installIntlayerMarkdown();

const content = useIntlayer("app").onChange((newContent) => {
  const el = document.querySelector<HTMLDivElement>(".edit-note")!;
  el.innerHTML = newContent.editNote.toHTML();
});

document.querySelector<HTMLDivElement>(".edit-note")!.innerHTML =
  content.editNote.toHTML();
```

> [!TIP]
> `content.editNote.toHTML()` `installIntlayerMarkdown` के कंपोनेंट के साथ HTML में रेंडर किया गया Markdown लौटाता है। विज़ुअल एडिटर के अंदर, यह उस selector में लिपटा होता है जो कंटेंट को एडिट करने योग्य बनाता है। `String(content.editNote)` कच्चा Markdown लौटाता है, जिसे `compileMarkdown` (`vanilla-intlayer/markdown`) को दिया जा सकता है।

> [!WARNING]
> केवल विश्वसनीय सामग्री के साथ `innerHTML` का उपयोग करें। यदि मार्कडाउन उपयोगकर्ता इनपुट से आता है, तो इसे पहले सैनिटाइज़ करें (उदाहरण के लिए DOMPurify के साथ)। आप एक सैनिटाइजिंग रेंडरर गतिशील रूप से स्थापित कर सकते हैं:
>
> ```typescript
> import {
>   compileMarkdown,
>   installIntlayerMarkdownDynamic,
> } from "vanilla-intlayer/markdown";
>
> await installIntlayerMarkdownDynamic(async () => {
>   const { default: DOMPurify } = await import("dompurify");
>   return (markdown) => DOMPurify.sanitize(compileMarkdown(markdown));
> });
> ```

</Step>
<Step number={10} title="अपने एप्लिकेशन में स्थानीयकृत रूटिंग जोड़ें" isOptional={true}>

प्रत्येक भाषा के लिए अद्वितीय रूट बनाने के लिए (SEO के लिए उपयोगी), आप सर्वर-साइड लोकेल पहचान के लिए अपने Vite कॉन्फ़िगरेशन में `intlayerProxy` का उपयोग कर सकते हैं।

इसे अपने Vite config में configure करें:

> ध्यान दें कि उत्पादन में `intlayerProxy` का उपयोग करने के लिए, आपको `vite-intlayer` को `devDependencies` से `dependencies` में ले जाने की आवश्यकता है।

> Intlayer v9 से `intlayerProxy()` `intlayer()` plugin में ही शामिल है और default रूप से enabled है। `routing.enableProxy` set न होने पर (auto mode), dev और preview servers stored locale के आधार पर redirect नहीं करते। Proxy को अलग से register करना वैकल्पिक है: यह backward compatibility और plugin order नियंत्रित करने के लिए बना हुआ है। इसे बंद करने के लिए `routing.enableProxy: false` set करें। [v9 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v9.md) देखें।

- [v9 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v9.md)

```typescript {3,7} fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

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

</Step>
<Step number={11} title="लोकेल बदलने पर URL बदलें" isOptional={true}>

लोकेल बदलने पर ब्राउज़र URL को अपडेट करने के लिए, Intlayer स्थापित करने के बाद `useRewriteURL()` को कॉल करें। यह आपके `routing.rewrite` rules लागू करता है, इसलिए उनके बिना कुछ नहीं करता।

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer, useRewriteURL } from "vanilla-intlayer";

installIntlayer();

// URL को तुरंत और हर बाद के लोकेल परिवर्तन पर फिर से लिखता है।
// सफाई के लिए एक अनसब्सक्राइब फ़ंक्शन लौटाता है।
const stopRewriteURL = useRewriteURL();
```

</Step>
<Step number={12} title="HTML भाषा और दिशा विशेषताओं को स्विच करें" isOptional={true}>

पहुंच और SEO के लिए वर्तमान लोकेल से मेल खाने के लिए `<html>` टैग की `lang` और `dir` विशेषताओं को अपडेट करें।

```typescript fileName="src/main.ts" codeFormat="typescript"
import { getHTMLTextDir, type LocalesValues } from "intlayer";
import { installIntlayer, useLocale } from "vanilla-intlayer";

installIntlayer();

const { locale, subscribe } = useLocale();

const setHTMLAttributes = (currentLocale: LocalesValues) => {
  document.documentElement.lang = currentLocale;
  document.documentElement.dir = getHTMLTextDir(currentLocale);
};

setHTMLAttributes(locale);
subscribe(setHTMLAttributes);
```

</Step>
<Step number={13} title="प्रति लोकेल शब्दकोशों को लेज़ी-लोड करें" isOptional={true}>

बड़े ऐप्स के लिए आप प्रत्येक लोकेल के शब्दकोश को उसके अपने चंक में विभाजित करना चाह सकते हैं। Vite के गतिशील `import()` के साथ `useDictionaryDynamic` का उपयोग करें। ये फ़ाइलें `importMode: "dynamic"` वाली dictionaries के लिए generate होती हैं (`intlayer.config.ts` में `dictionary.importMode` set करें)।

```typescript fileName="src/app.ts" codeFormat="typescript"
import { installIntlayer, useDictionaryDynamic } from "vanilla-intlayer";

installIntlayer();

const unsubscribe = useDictionaryDynamic(
  {
    en: () =>
      import("../.intlayer/dynamic_dictionary/json/app/en.json").then(
        (module) => module.default
      ),
    fr: () =>
      import("../.intlayer/dynamic_dictionary/json/app/fr.json").then(
        (module) => module.default
      ),
    es: () =>
      import("../.intlayer/dynamic_dictionary/json/app/es.json").then(
        (module) => module.default
      ),
  },
  "app"
).onChange((content) => {
  document.querySelector("h1")!.textContent = String(content.title);
});
```

> प्रत्येक लोकेल का बंडल केवल तभी प्राप्त किया जाता है जब वह लोकेल सक्रिय हो जाता है और परिणाम कैश किया जाता है - उसी लोकेल पर बाद के स्विच त्वरित होते हैं।

</Step>
<Step number={14} title="अपने घटकों की सामग्री निकालें" isOptional={true}>

हज़ारों मौजूदा files को हाथ से बदलने में समय लगता है।

Intlayer का [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) / [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) आपके components को बदलकर उनका content निकालता है।

- [कंपाइलर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [एक्सट्रैक्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

इसे सेट करने के लिए, आप अपनी `intlayer.config.ts` फ़ाइल में `compiler` अनुभाग जोड़ सकते हैं:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... आपके बाकी कॉन्फ़िगरेशन
  compiler: {
    /**
     * इंगित करता है कि क्या कंपाइलर सक्षम होना चाहिए।
     */
    enabled: true,

    /**
     * इंगित करता है कि क्या घटकों को बदलने के बाद सहेजा जाना चाहिए।
     * इस तरह, कंपाइलर को ऐप को बदलने के लिए केवल एक बार चलाया जा सकता है, और फिर इसे हटाया जा सकता है।
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract कमांड'>

अपने घटकों को बदलने और सामग्री निकालने के लिए एक्सट्रैक्टर चलाएं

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
 <Tab value='Babel कंपाइलर'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

`intlayerCompiler` प्लगइन शामिल करने के लिए अपना `vite.config.ts` अपडेट करें:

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

अपने घटकों को बदलने और सामग्री निकालने के लिए अपना एप्लिकेशन बिल्ड करें

```bash packageManager="npm"
npm run build # या npm run dev
```

```bash packageManager="pnpm"
pnpm run build # या pnpm run dev
```

```bash packageManager="yarn"
yarn build # या yarn dev
```

```bash packageManager="bun"
bun run build # या bun run dev
```

 </Tab>
</Tabs>
</Step>
<Step number={15} title="अंतरराष्ट्रीयकृत लिंक" isOptional={true}>

`<a href="/about">` फ़्रेंच पाठकों को अंग्रेज़ी पेज पर ले जाता है। नीचे दिया function `localizeHref` से किसी container के लिंक localize करता है, और भाषा बदलने पर उन्हें अपडेट करता है:

```typescript fileName="src/localized-links.ts"
import { type LocalesValues, localizeHref } from "intlayer";
import { useLocale } from "vanilla-intlayer";

export const localizeLinks = (container: ParentNode): (() => void) => {
  const { locale, subscribe } = useLocale();

  const update = (currentLocale: LocalesValues) => {
    for (const link of container.querySelectorAll<HTMLAnchorElement>(
      "a[href]"
    )) {
      link.dataset.href ??= link.getAttribute("href") ?? "";
      link.setAttribute("href", localizeHref(link.dataset.href, currentLocale));
    }
  };

  update(locale);

  return subscribe(update);
};
```

बाहरी लिंक, relative paths (`#faq`, `../`) और फ़ाइलें (`/logo.png`) जैसी हैं वैसी ही रहती हैं।

<Tabs group="localized-link">
  <Tab label="Component" value="component">

कोड से navigate करते समय destination को इसी तरह localize करें। नीचे दिए गए function के साथ, `navigate("/about")` `/fr/about` पर ले जाता है:

```typescript fileName="src/navigate.ts"
import { localizeHref } from "intlayer";
import { getIntlayerClient } from "vanilla-intlayer";

export const navigate = (path: string) =>
  window.location.assign(localizeHref(path, getIntlayerClient().locale));
```

  </Tab>
  <Tab label="localize()" value="localize">

अपने navigation function को `localize` से wrap करें: `navigate("/about")` `/fr/about` पर ले जाता है।

```typescript fileName="src/navigate.ts"
import { localize } from "vanilla-intlayer/navigation";

export const navigate = localize((path: string) =>
  window.location.assign(path)
);
```

- किसी दूसरे लोकेल पर जाने के लिए `locale` पास करें: `localize(navigate, { locale: "es" })("/about")` `/es/about` पर ले जाता है।

  </Tab>

</Tabs>

</Step>

</Steps>

### (वैकल्पिक) साइटमैप और robots.txt (बिल्ड-टाइम जनरेशन)

Intlayer `generateSitemap` और `getMultilingualUrls` उपलब्ध कराता है ताकि आप क्रॉलर-तैयार बहुभाषी `sitemap.xml` और `robots.txt` बनाकर `public/` में स्वचालित लिख सकें। आमतौर पर Vite से **पहले** छोटा Node स्क्रिप्ट चलाएँ (जैसे npm `predev` / `prebuild`)।

#### साइटमैप

Intlayer का साइटमैप जनरेटर आपकी लोकेल सेटिंग का सम्मान करता है और क्रॉलर के लिए मेटाडेटा जोड़ता है।

> जनरेट साइटमैप `xhtml:link` (hreflang) नेमस्पेस को सपोर्ट करता है। सपाट URL सूची के बजाय Intlayer हर पृष्ठ के सभी भाषा संस्करणों को दोतरफा जोड़ता है (जैसे `/about`, `/fr/about`, या `/about?locale=fr` - रूटिंग मोड पर निर्भर)। इससे search engines localized URLs को आपस में जोड़ पाते हैं।

#### Robots.txt

`getMultilingualUrls` का उपयोग करें ताकि `Disallow` नियम संवेदनशील पथों के सभी बहुभाषी रूपों को कवर करें।

#### 1. प्रोजेक्ट रूट में `generate-seo.mjs` जोड़ें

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

स्क्रिप्ट को `intlayer` इम्पोर्ट करने के लिए पैकेज इंस्टॉल होना चाहिए। प्रोडक्शन में `SITE_URL` सेट करें (जैसे CI में)।

> Node ESM के लिए `generate-seo.mjs` पसंद करें। `generate-seo.js` के लिए `package.json` में `"type": "module"` या अन्य ESM सेटअप करें।

#### 2. Vite से पहले स्क्रिप्ट चलाएँ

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

pnpm या yarn हो तो कमांड अनुकूलित करें। अगर आपके workflow में ठीक बैठे तो यही script CI या किसी अन्य step से भी चला सकते हैं।

### TypeScript कॉन्फ़िगर करें

अपने content पर autocompletion और type errors पाने के लिए generated types शामिल करें। `intlayer init` यह आपके लिए कर देता है:

```json5 fileName="tsconfig.json"
{
  "compilerOptions": {
    // ...
  },
  "include": ["src", ".intlayer/**/*.ts"],
}
```

### Git कॉन्फ़िगरेशन

`.intlayer` फ़ोल्डर आपकी content फ़ाइलों से generate होता है, इसलिए इसे Git से बाहर रखें। `intlayer init` यह आपके लिए कर देता है:

```bash
# Intlayer द्वारा उत्पन्न फ़ाइलों को अनदेखा करें
.intlayer
```

### VS Code एक्सटेंशन

Intlayer के साथ अपने विकास अनुभव को बेहतर बनाने के लिए, आप आधिकारिक **Intlayer VS Code एक्सटेंशन** स्थापित कर सकते हैं।

- [VS Code Marketplace से इंस्टॉल करें](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

यह एक्सटेंशन प्रदान करता है:

- अनुवाद कुंजियों के लिए **स्वतः पूर्णता**।
- गुम अनुवादों के लिए **रीयल-टाइम त्रुटि पहचान**।
- अनुवादित सामग्री का **इनलाइन पूर्वावलोकन**।
- अनुवादों को आसानी से बनाने और अपडेट करने के लिए **त्वरित क्रियाएं**।

![Home.tsx में useIntlayer पर F12 दबाने से content फ़ाइल home.content.ts खुलती है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

एक्सटेंशन का उपयोग करने के तरीके के बारे में अधिक विवरण के लिए, [Intlayer VS Code एक्सटेंशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) देखें।

- [Intlayer VS Code एक्सटेंशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

### आगे बढ़ें

आगे बढ़ने के लिए, आप [विजुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) लागू कर सकते हैं या [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) का उपयोग करके अपनी सामग्री को बाहरी बना सकते हैं।

![विज़ुअल एडिटर: ऐप में चुना गया टेक्स्ट और साइड पैनल में उसके अंग्रेज़ी, फ़्रेंच और स्पेनिश मान](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [विजुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Vite और Vanilla JS अनुप्रयोगों के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

Vite की i18n पर कोई विशेष राय नहीं है, इसलिए चुनाव Vanilla JS पारिस्थितिकी तंत्र से आता है:

- **हाथ से लिखा dictionary object** जिसे entry point में import किया जाता है: कोई dependency नहीं, लेकिन न typing, न plural rules, और कोई अनुवाद छूटने पर बताने वाला कुछ नहीं।
- **`i18next`**: परिपक्व और framework से स्वतंत्र, लेकिन एक runtime जोड़ता है और catalogs को JSON के रूप में load करता है।
- **`Intlayer`**: सबसे उन्नत समाधान। Content आपके codebase में कहीं भी declare होता है ([हर component के पास या केंद्रीकृत](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md)) और build time पर Vite plugin उसे compile करता है, पूरी तरह typed, AI अनुवाद, visual editor और Intlayer Studio के साथ।

Vite में खास फ़ायदा यह है कि अनुवाद runtime पर JSON के रूप में fetch होने के बजाय compile time पर resolve और tree shake होते हैं, इसलिए पेज केवल वही entries भेजता है जिन्हें वह render करता है। [why Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md) और [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) देखें।

- [Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)
- [i18n लाइब्रेरी बेंचमार्क: बंडल और परफ़ॉर्मेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

</Question>
<Question title="i18n मेरे Vite बंडल आकार को कितना बढ़ाता है?">

नेमस्पेस-आधारित समाधानों की तुलना में बहुत कम, क्योंकि एक पृष्ठ कभी भी उस कैटलॉग को डाउनलोड नहीं करता है जिसे वह रेंडर नहीं करता है। बिल्ड-टाइम कंपाइलर `useIntlayer` कॉल को घटक द्वारा उपयोग की जाने वाली सटीक प्रविष्टियों से बदल देता है, और [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) शेष को प्रति लोकेल विभाजित करते हैं। [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) और [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) देखें।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

</Question>
<Question title="क्या मैं अपने मॉड्यूल को फिर से लिखे बिना i18next से माइग्रेट कर सकता हूँ?">

काफ़ी हद तक हाँ। Content को ले जाने के लिए [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md) का पालन करें। आप धीरे-धीरे भी migrate कर सकते हैं: [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) आपके मौजूदा JSON catalogs को source of truth रखता है और उनसे Intlayer dictionaries बनाता है, इसलिए एक-एक component बदलते समय दोनों layers sync में रहती हैं।

- [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)
- [Sync JSON प्लगइन: अपनी i18n JSON फ़ाइलें रखें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON translation files को रख सकता हूं?">

हाँ। [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) आपकी `/messages/{locale}/{namespace}.json` फ़ाइलों को सत्य का स्रोत बनाए रखता है और दोनों दिशाओं में उनसे Intlayer dictionaries बनाता है। [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) gettext catalogs के लिए भी ऐसा ही करता है, और [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) आपको locales को एक फ़ाइल में समूहीकृत करने के बजाय भाषा के अनुसार content को विभाजित करने देते हैं।

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

</Question>
<Question title="क्या मुझे अपनी content को key by key move करना होगा?">

नहीं। `npx intlayer extract` चलाएं और Intlayer आपकी फ़ाइलों को पढ़ता है, उपयोगकर्ता के अनुकूल स्ट्रिंग्स निकालता है, और प्रत्येक के बगल में एक `.content` फ़ाइल लिखता है, जिससे आप कैटलॉग में मैन्युअल रूप से कॉपी करने के बजाय एक diff की समीक्षा करते हैं। इस गाइड का चरण 14 इसे विस्तार से समझाता है।

पूरी तरह automated pipeline के लिए, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) build time पर यही काम करता है: हर बदलाव पर आपका JSX, TSX, Vue और Svelte source scan करता है, dictionaries generate करता है और hot module replacement से उन्हें sync रखता है, इसलिए हाथ से कोई key maintain नहीं करनी पड़ती।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

कंपाइलर को चालू करने से पहले दो सीमाएं जानने योग्य हैं। यह स्थिर विश्लेषण द्वारा काम करता है, इसलिए जो स्ट्रिंग्स केवल रनटाइम पर मौजूद होती हैं, जैसे कि API त्रुटि कोड या CMS फ़ील्ड, वे पहुंच से बाहर रहती हैं। और इसे `className="active"` या स्थिति कोड जैसे एप्लिकेशन लॉजिक से उपयोगकर्ता के सामने आने वाले टेक्स्ट को अलग करना होगा, जिसके लिए एक बड़े कोडबेस में कुछ एनोटेशन की आवश्यकता होती है। [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) आपको लूप में रखकर दोनों से बचाता है।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: किसी `useIntlayer` key से उसे declare करने वाली content फ़ाइल पर जाएँ, component से content extract करें, और command palette या Intlayer tab से build, fill, test, push और pull चलाएँ।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: LSP बोलने वाले किसी भी editor में वही सुविधा: go to definition, find all references, अनुवादित value का hover preview, keys और fields का autocompletion, और कहीं भी declare न हुई key पर warning। यह `i18next`, `react-i18next`, `next-intl` और `use-intl` calls भी resolve करता है, जो migration में मदद करता है।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: Intlayer documentation और CLI को Cursor, VS Code, Claude Desktop, Claude Code और ChatGPT के लिए उपलब्ध कराता है, ताकि assistant अनुमान के बजाय मौजूदा docs से जवाब दे और `intlayer fill` जैसे commands खुद चला सके।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: `intlayer-config`, `intlayer-cli` और `intlayer-content` जैसी skills, और हर framework के लिए एक, जो agent को आपका routing setup और content node types सिखाती हैं।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` hardcoded strings पकड़ता है; static dictionary keys और unused content के लिए और rules हैं।

</Question>
<Question title="Vanilla JS ऐप के अंदर अनुवादित सामग्री का उपयोग कैसे करें?">

Step 5 में दिखाए अनुसार अपने entry point में Intlayer शुरू करें, फिर `useIntlayer` से content पढ़ें और उसे DOM में लिखें। यहाँ न कोई framework है न virtual DOM, इसलिए nodes कब update हों यह आप तय करते हैं। Step 9 में Markdown और HTML content की rendering बताई गई है।

</Question>
<Question title="क्या Intlayer Vite देव सर्वर और HMR के साथ काम करता है?">

हाँ। `intlayer()` Vite plugin आपकी `.content.ts` फ़ाइलों पर नज़र रखता है और save होते ही प्रभावित dictionaries को rebuild करता है, इसलिए dev server restart किए बिना बदलाव दिखते हैं, और साथ ही types भी दोबारा generate होते हैं ताकि autocompletion sync में रहे।

</Question>
<Question title="स्थानीयकृत रूटिंग कैसे सेट करें?">

Step 10 और 11 localized routes और locale बदलने पर URL rewrite करने के बारे में हैं। `routing.mode` URL scheme तय करता है: `"prefix-no-default"` (default, `/about` और `/fr/about`), `"prefix-all"`, `"no-prefix"` (locale cookie, header या domain से तय होता है) या `"search-params"` (`/about?locale=fr`)। [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="अरबी या हिब्रू जैसी दाएं से बाएं लिखी जाने वाली भाषाओं का समर्थन कैसे करें?">

`getHTMLTextDir` किसी दिए गए लोकेल के लिए `ltr`, `rtl`, या `auto` लौटाता है, जिससे आप सक्रिय लोकेल से रूट तत्व पर `lang` और `dir` बाइंड कर सकते हैं और अपनी तार्किक CSS विशेषताओं को बाकी संभालने दे सकते हैं।

</Question>
<Question title="क्लाइंट-रेंडर किए गए Vite ऐप में SEO मेटाडेटा कैसे प्रबंधित करें?">

सक्रिय locale से `html` element पर `lang` और `dir` set करें, और `getMultilingualUrls` से हर declared locale के लिए `x-default` सहित `hreflang` alternates emit करें। जिन पेजों का भरोसेमंद ढंग से crawl होना ज़रूरी है, उनके लिए pre-rendered या server rendered setup चुनें।

</Question>
<Question title="मैं ऐप को AI के साथ स्वचालित रूप से कैसे अनुवाद करूँ?">

`npx intlayer fill` चलाएं। यह कमांड आपके चुने हुए LLM का उपयोग करके आपके अपने प्रदाता और API कुंजी के साथ लापता अनुवादों को भरता है, और `--git-diff` बदली गई फ़ाइलों तक संचालन को सीमित करता है। [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) और [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) देखें।

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)

</Question>
<Question title="क्या Intlayer बहुवचन, लिंग और समृद्ध पाठ (rich text) का समर्थन करता है?">

हाँ: [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md), [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md), शर्तें, [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md), और संख्याओं, तिथियों और मुद्राओं के लिए [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)।

- [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md)
- [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md)
- [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)

</Question>
<Question title="क्या मैं केवल वही भाषा लोड कर सकता हूँ जिसकी विज़िटर को आवश्यकता है?">

हाँ। चरण 13 प्रति लोकेल शब्दकोशों की लेज़ी लोडिंग को कवर करता है, इसलिए प्रारंभिक पेलोड केवल एक भाषा रखता है और आवश्यकतानुसार अन्य लोड किए जाते हैं। [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) देखें।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)

</Question>
<Question title="अनुवादक कोड को छुए बिना सामग्री को कैसे संपादित कर सकते हैं?">

[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) के माध्यम से, जो किसी को भी सीधे चलते हुए ऐप में टेक्स्ट संपादित करने देता है, या [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) के माध्यम से, जो सामग्री को अलग करता है ताकि कोड को फिर से तैनात किए बिना उसे अपडेट किया जा सके।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, Apache 2.0 लाइसेंस के तहत, व्यावसायिक उपयोग सहित। होस्टेड Studio एक वैकल्पिक सशुल्क सेवा है जिसे [स्वयं होस्ट (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) भी किया जा सकता है।

- [स्वयं होस्ट (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

</Question>

</FAQ>
