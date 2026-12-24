---
createdAt: 2026-03-31
updatedAt: 2026-12-23
priority: 9
title: "Vanilla JS i18n - अपने ऐप को अनुवाद करने का पूर्ण गाइड"
description: "बिना फ़्रेमवर्क के सादे JavaScript में Intlayer सेट करें: स्टैटिक HTML पेज का अनुवाद करें, लोकेल बदलें और कंटेंट टाइप्ड रखें।"
keywords:
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - Vanilla JS
  - JavaScript
  - TypeScript
  - HTML
slugs:
  - doc
  - environment
  - vanilla
applicationTemplate: https://github.com/aymericzip/intlayer-vanilla-template
applicationShowcase: https://vanilla.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` और `compiler.output` के बजाय content rules का उपयोग करें"
  - version: 8.9.0
    date: 2026-05-04
    changes: "सॉलिड useIntlayer API उपयोग को सीधे प्रॉपर्टी एक्सेस में अपडेट करें"
  - version: 8.4.10
    date: 2026-03-31
    changes: "इतिहास प्रारंभ"
author: aymericzip
---

# Intlayer का उपयोग करके अपनी Vanilla JS वेबसाइट का अनुवाद करें

<Tabs defaultTab="code">
  <Tab label="कोड" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vanilla-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="डेमो" value="demo">

<iframe
  src="https://vanilla.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="डेमो - intlayer-vanilla-template"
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
<Accordion header="पूर्ण वेनिला जेएस कवरेज">

**फ्रेमवर्क पर निर्भर न रहने वाला कंटेंट प्रबंधन**, **TypeScript समर्थन** और प्लेन JavaScript में अंतर्राष्ट्रीयकरण (i18n) को स्केल करने के लिए ज़रूरी सब कुछ।

</Accordion>
<Accordion header="Bundle size">

अपने पृष्ठों में विशाल JSON फ़ाइलें लोड करने के बजाय, केवल आवश्यक सामग्री लोड करें।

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
<Accordion header="ऑटोमेशन">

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

## Vanilla JS एप्लिकेशन में Intlayer सेट करने के लिए चरण-दर-चरण मार्गदर्शिका

<Steps>
<Step number={1} title="निर्भरताएँ स्थापित करें">

npm का उपयोग करके आवश्यक पैकेज स्थापित करें:

```bash packageManager="npm"
npm install intlayer vanilla-intlayer

# कॉन्फ़िगरेशन फ़ाइल के साथ intlayer प्रारंभ करें
npx intlayer init --no-gitignore

# शब्दकोश बनाएँ
npx intlayer build

# intlayer और vanilla-intlayer का स्टैंडअलोन बंडल जनरेट करें
# यह फ़ाइल आपकी HTML फ़ाइल में आयात की जाएगी
# हर कंटेंट बदलाव के बाद इसे फिर चलाएँ
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm add intlayer vanilla-intlayer

# कॉन्फ़िगरेशन फ़ाइल के साथ intlayer प्रारंभ करें
pnpm intlayer init --no-gitignore

# शब्दकोश बनाएँ
pnpm intlayer build

# intlayer और vanilla-intlayer का स्टैंडअलोन बंडल जनरेट करें
# यह फ़ाइल आपकी HTML फ़ाइल में आयात की जाएगी
# हर कंटेंट बदलाव के बाद इसे फिर चलाएँ
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn add intlayer vanilla-intlayer

# intlayer कॉन्फ़िगरेशन फ़ाइल, TypeScript यदि सेट किया गया है, env var प्रारंभ करें
yarn intlayer init --no-gitignore

# शब्दकोश बनाएँ
yarn intlayer build

# intlayer और vanilla-intlayer का स्टैंडअलोन बंडल जनरेट करें
# यह फ़ाइल आपकी HTML फ़ाइल में आयात की जाएगी
# हर कंटेंट बदलाव के बाद इसे फिर चलाएँ
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun add intlayer vanilla-intlayer

# कॉन्फ़िगरेशन फ़ाइल के साथ intlayer प्रारंभ करें
bun x intlayer init --no-gitignore

# शब्दकोश बनाएँ
bun x intlayer build

# intlayer और vanilla-intlayer का स्टैंडअलोन बंडल जनरेट करें
# यह फ़ाइल आपकी HTML फ़ाइल में आयात की जाएगी
# हर कंटेंट बदलाव के बाद इसे फिर चलाएँ
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

- **intlayer**
  मुख्य पैकेज जो कॉन्फ़िगरेशन प्रबंधन, अनुवाद, [सामग्री घोषणा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md), ट्रांसपाइलेशन और [CLI कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) के लिए अंतर्राष्ट्रीयकरण उपकरण प्रदान करता है।

- **vanilla-intlayer**
  पैकेज जो Intlayer को शुद्ध JavaScript / TypeScript अनुप्रयोगों के साथ एकीकृत करता है। यह एक पब/सब सिंगलटन (`IntlayerClient`) और कॉलबैक-आधारित सहायक (`useIntlayer`, `useLocale`, आदि) प्रदान करता है ताकि आपके ऐप का कोई भी हिस्सा बिना किसी UI फ्रेमवर्क पर निर्भर हुए लोकेल परिवर्तनों पर प्रतिक्रिया कर सके।

> `intlayer standalone` उन पैकेजों, locales और लॉजिक (जैसे रीडायरेक्ट या प्रीफ़िक्स) को tree-shaking से हटा देता है जिनका आपका कॉन्फ़िगरेशन उपयोग नहीं करता।

</Step>
<Step number={2} title="आपके प्रोजेक्ट का कॉन्फ़िगरेशन">

### आर्किटेक्चर

इस आर्किटेक्चर में, कोर `intlayer` बिना किसी फ्रंटएंड फ्रेमवर्क के मानक JavaScript या TypeScript वातावरण में शब्दकोशों को घोषित और उपभोग करने के लिए JavaScript API प्रदान करता है।

```bash
.
├── src
│   ├── app.content.mjs
│   └── main.js
├── index.html
├── intlayer.config.mjs
└── package.json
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
<Step number={3} title="अपने HTML में बंडल आयात करें">

एक बार जब आप `intlayer.js` बंडल जनरेट कर लेते हैं, तो आप इसे अपनी HTML फ़ाइल में आयात कर सकते हैं:

```html fileName="index.html"
<!DOCTYPE html>
<html lang="hi">
  <head>
    <meta charset="UTF-8" />

    <!-- बंडल आयात करें -->
    <script src="./intlayer.js" defer></script>
    <!-- अपनी मुख्य स्क्रिप्ट आयात करें -->
    <script src="./src/main.js" type="module"></script>
  </head>
  <body>
    <h1 id="title"></h1>
    <p class="read-the-docs"></p>
  </body>
</html>
```

बंडल `window` पर वैश्विक ऑब्जेक्ट के रूप में `Intlayer` और `VanillaIntlayer` को उजागर करता है।

</Step>
<Step number={4} title="अपने प्रवेश बिंदु में Intlayer को बूटस्ट्रैप करें">

अपने `src/main.js` में, किसी भी सामग्री को रेंडर करने से **पहले** `installIntlayer()` कॉल करें ताकि वैश्विक लोकेल सिंगलटन तैयार हो जाए।

```javascript fileName="src/main.js"
const { installIntlayer } = window.VanillaIntlayer;

// किसी भी i18n सामग्री को रेंडर करने से पहले कॉल किया जाना चाहिए।
installIntlayer();
```

`md()` कंटेंट बिना किसी सेटअप के रेंडर होता है: `toHTML()` उसका HTML लौटाता है, और बाकी कंटेंट के लिए एस्केप किया हुआ टेक्स्ट। कस्टम कंपोनेंट या कस्टम रेंडरर सेट करने वाला `installIntlayerMarkdown()` `vanilla-intlayer/markdown` से आता है और `window.VanillaIntlayer` ग्लोबल का हिस्सा नहीं है।

```javascript fileName="src/main.js"
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;

installIntlayer();

const content = useIntlayer("app");
document.querySelector("h1").innerHTML = content.title.toHTML();
```

</Step>
<Step number={5} title="अपनी सामग्री घोषित करें">

अनुवादों को संग्रहीत करने के लिए सामग्री घोषणाएं बनाएं और प्रबंधित करें:

```typescript fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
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
      es: "Haga clic en el logotipo de Vite para obtener más información",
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
        "es": "Haga clic en el logotipo de Vite para obtener más información"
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
<Step number={6} title="अपने JavaScript में Intlayer का उपयोग करें">

`window.VanillaIntlayer` ऑब्जेक्ट API सहायक प्रदान करता है: `useIntlayer(key, locale?)` किसी दिए गए कुंजी के लिए अनुवादित सामग्री लौटाता है।

```javascript fileName="src/main.js"
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;

installIntlayer();

// वर्तमान लोकेल के लिए प्रारंभिक सामग्री प्राप्त करें।
// जब भी लोकेल बदलता है तो सूचित होने के लिए .onChange() जोड़ें।
const content = useIntlayer("app").onChange((newContent) => {
  // केवल प्रभावित DOM नोड्स को पुनः रेंडर या पैच करें
  document.querySelector("h1").textContent = String(newContent.title);
  document.querySelector(".read-the-docs").textContent = String(
    newContent.readTheDocs
  );
});

// प्रारंभिक रेंडर
document.querySelector("h1").textContent = String(content.title);
document.querySelector(".read-the-docs").textContent = String(
  content.readTheDocs
);
```

> लीफ़ मानों को `String()` में लपेटकर स्ट्रिंग के रूप में एक्सेस करें, जो नोड की `toString()` विधि को कॉल करता है और अनुवादित पाठ लौटाता है।
>
> जब आपको मूल HTML विशेषता (जैसे `alt`, `aria-label`) के मान की आवश्यकता हो, तो सीधे `.value` का उपयोग करें:
>
> ```javascript
> img.alt = content.viteLogoLabel.value;
> ```

</Step>
<Step number={7} title="अपनी सामग्री की भाषा बदलें" isOptional={true}>

अपनी सामग्री की भाषा बदलने के लिए, `useLocale` द्वारा प्रदान किए गए `setLocale` फ़ंक्शन का उपयोग करें।

```javascript fileName="src/locale-switcher.js"
const { getLocaleName } = window.Intlayer;
const { useLocale } = window.VanillaIntlayer;

// src/main.js में उपयोग:
// import { setupLocaleSwitcher } from "./locale-switcher.js";
// setupLocaleSwitcher(document.body);
export function setupLocaleSwitcher(container) {
  const { locale, availableLocales, setLocale, subscribe } = useLocale();

  const select = document.createElement("select");
  select.setAttribute("aria-label", "भाषा");

  const render = (currentLocale) => {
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

  select.addEventListener("change", () => setLocale(select.value));

  // जब लोकेल कहीं और से बदलता है तो ड्रॉपडाउन को सिंक में रखें
  return subscribe((newLocale) => render(newLocale));
}
```

</Step>
<Step number={8} title="HTML भाषा और दिशा विशेषताएँ स्विच करें" isOptional={true}>

पहुंच और SEO के लिए वर्तमान लोकेल से मेल खाने के लिए `<html>` टैग की `lang` और `dir` विशेषताओं को अपडेट करें।

```javascript fileName="src/main.js"
const { getHTMLTextDir } = window.Intlayer;
const { installIntlayer, useLocale } = window.VanillaIntlayer;

installIntlayer();

const { locale, subscribe } = useLocale();

const setHTMLAttributes = (currentLocale) => {
  document.documentElement.lang = currentLocale;
  document.documentElement.dir = getHTMLTextDir(currentLocale);
};

setHTMLAttributes(locale);
subscribe(setHTMLAttributes);
```

</Step>
<Step number={9} title="प्रति लोकेल शब्दकोशों को आलसी-लोड (Lazy-load) करें" isOptional={true}>

`intlayer.config.ts` में `dictionary.importMode: "dynamic"` होने पर build हर locale के लिए एक JSON फ़ाइल लिखता है, और `useDictionaryDynamic` मौजूदा locale की फ़ाइल ज़रूरत पड़ने पर लोड करता है।

```javascript fileName="src/app.js"
const { installIntlayer, useDictionaryDynamic } = window.VanillaIntlayer;

installIntlayer();

const loadLocale = (locale) => () =>
  import(`../.intlayer/dynamic_dictionary/json/app/${locale}.json`, {
    with: { type: "json" },
  }).then((module) => module.default);

const { unsubscribe } = useDictionaryDynamic(
  {
    en: loadLocale("en"),
    fr: loadLocale("fr"),
    es: loadLocale("es"),
  },
  "app"
).onChange((content) => {
  document.querySelector("h1").textContent = String(content.title);
});
```

> ये फ़ाइलें ब्राउज़र खुद मंगाता है, इसलिए आपके वेब सर्वर को `.intlayer` फ़ोल्डर सर्व करना होगा।

</Step>

</Steps>

### TypeScript कॉन्फ़िगर करें

सुनिश्चित करें कि आपके TypeScript कॉन्फ़िगरेशन में स्वतः जनित प्रकार शामिल हैं।

```json5 fileName="tsconfig.json"
{
  "compilerOptions": {
    // ...
  },
  "include": ["src", ".intlayer/**/*.ts"],
}
```

### VS Code एक्सटेंशन

Intlayer के साथ अपने विकास अनुभव को बेहतर बनाने के लिए, आप आधिकारिक **Intlayer VS Code एक्सटेंशन** स्थापित कर सकते हैं।

- [VS Code Marketplace से इंस्टॉल करें](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

यह एक्सटेंशन प्रदान करता है:

- अनुवाद कुंजियों के लिए **स्वतः पूर्णता**।
- गुम अनुवादों के लिए **वास्तविक समय त्रुटि पहचान**।
- अनुवादित सामग्री का **इनलाइन पूर्वावलोकन**।
- अनुवादों को आसानी से बनाने और अपडेट करने के लिए **त्वरित कार्य**।

![Home.tsx में useIntlayer पर F12 दबाने से content फ़ाइल home.content.ts खुलती है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

एक्सटेंशन का उपयोग करने के तरीके के बारे में अधिक विवरण के लिए, [Intlayer VS Code एक्सटेंशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) देखें।

- [Intlayer VS Code एक्सटेंशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

### आगे बढ़ें

आगे बढ़ने के लिए, आप [विजुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) को लागू कर सकते हैं या [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) का उपयोग करके अपनी सामग्री को बाहरी बना सकते हैं।

![विज़ुअल एडिटर: ऐप में चुना गया टेक्स्ट और साइड पैनल में उसके अंग्रेज़ी, फ़्रेंच और स्पेनिश मान](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या मैं बिना किसी बंडलर या फ्रेमवर्क के Intlayer का उपयोग कर सकता हूँ?">

हाँ, यह गाइड यही बताती है। आप चरण 3 के अनुसार `vanilla-intlayer` बंडल को सीधे अपने HTML में इम्पोर्ट करते हैं, उसे अपने एंट्री पॉइंट में शुरू करते हैं, और `useIntlayer` से कंटेंट पढ़ते हैं। न Vite, न webpack और न किसी build पाइपलाइन की ज़रूरत है।

</Question>
<Question title="i18n मेरे पृष्ठ के भार को कितना बढ़ाता है?">

रनटाइम पर लोड होने वाले कैटलॉग से कम। कंटेंट पहले से कंपाइल की गई डिक्शनरी से आता है, और हर locale के लिए lazy loading (चरण 9) के साथ पेज दूसरी भाषा तभी डाउनलोड करता है जब विज़िटर भाषा बदलता है। [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md), [डायनेमिक डिक्शनरी: कलेक्शन और वेरिएंट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) और [i18n लाइब्रेरी बेंचमार्क: बंडल और परफ़ॉर्मेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) देखें।

- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [डायनेमिक डिक्शनरी: कलेक्शन और वेरिएंट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [i18n लाइब्रेरी बेंचमार्क: बंडल और परफ़ॉर्मेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

</Question>
<Question title="क्या मैं अपनी स्क्रिप्ट को फिर से लिखे बिना i18next से माइग्रेट कर सकता हूँ?">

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

नहीं। `npx intlayer extract` चलाएं और Intlayer आपकी source files को पढ़ता है, user facing strings को निकालता है और प्रत्येक के बगल में एक `.content` file लिखता है, इसलिए आप strings को एक catalog में एक-एक करके कॉपी करने के बजाय एक diff की समीक्षा करते हैं। [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) देखें।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

पूरी तरह स्वचालित पाइपलाइन के लिए [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) यही काम build के समय JSX, TSX, Vue और Svelte सोर्स पर करता है, और हर बदलाव पर डिक्शनरी बनाता है, ताकि हाथ से कोई key न संभालनी पड़े। यह स्टैटिक विश्लेषण से काम करता है, इसलिए केवल रनटाइम पर मौजूद स्ट्रिंग उसकी पहुँच से बाहर रहती हैं, और उपयोगकर्ता को दिखने वाले टेक्स्ट को एप्लिकेशन लॉजिक से अलग पहचानने के लिए उसे कुछ एनोटेशन चाहिए।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: किसी `useIntlayer` key से उसे declare करने वाली content फ़ाइल पर जाएँ, component से content extract करें, और command palette या Intlayer tab से build, fill, test, push और pull चलाएँ।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: LSP बोलने वाले किसी भी editor में वही सुविधा: go to definition, find all references, अनुवादित value का hover preview, keys और fields का autocompletion, और कहीं भी declare न हुई key पर warning। यह `i18next`, `react-i18next`, `next-intl` और `use-intl` calls भी resolve करता है, जो migration में मदद करता है।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: Intlayer documentation और CLI को Cursor, VS Code, Claude Desktop, Claude Code और ChatGPT के लिए उपलब्ध कराता है, ताकि assistant अनुमान के बजाय मौजूदा docs से जवाब दे और `intlayer fill` जैसे commands खुद चला सके।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: `intlayer-config`, `intlayer-cli` और `intlayer-content` जैसी skills, और हर framework के लिए एक, जो agent को आपका routing setup और content node types सिखाती हैं।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` hardcoded strings पकड़ता है; static dictionary keys और unused content के लिए और rules हैं।

</Question>
<Question title="सादे JavaScript वेबसाइट के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

- **हाथ से लिखा डिक्शनरी ऑब्जेक्ट**, आमतौर पर हर भाषा की एक JSON फ़ाइल जो `fetch` से लोड होती है: कोई डिपेंडेंसी नहीं, पर न टाइपिंग, न बहुवचन नियम, और न ही कुछ ऐसा जो बताए कि अनुवाद छूटा है।
- CDN से **`i18next`**: परिपक्व और फ्रेमवर्क से स्वतंत्र, प्लगइन इकोसिस्टम के साथ, पर यह एक रनटाइम और अपनी कैटलॉग लोडिंग जोड़ता है।
- **`Intlayer`**: बहुवचन और लिंग नियमों वाला घोषित कंटेंट, locale पहचान, दाएँ-से-बाएँ समर्थन और हर locale के लिए lazy loading, साथ में AI से छूटे अनुवाद भरने वाली CLI और गैर-डेवलपर्स के लिए विज़ुअल एडिटर।

[Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md) देखें।

- [Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)

</Question>
<Question title="अनुवाद कैसे पढ़ें और इसे DOM में कैसे डालें?">

अपनी डिक्शनरी key के साथ `useIntlayer` कॉल करें और चरण 6 के अनुसार वैल्यू खुद नोड में लिखें। कोई फ्रेमवर्क न होने से कुछ भी अपने-आप दोबारा रेंडर नहीं होता: locale बदलने पर नोड आप अपडेट करते हैं, जो चरण 7 में बताया गया है।

</Question>
<Question title="विज़िटर की भाषा का पता कैसे लगाया जाता है?">

`routing.storage` में सूचीबद्ध स्रोतों से, जैसे cookie या `localStorage`, और न मिलने पर आपके डिफ़ॉल्ट locale से। विज़िटर की चुनी हुई भाषा अगली विज़िट के लिए सहेजी जाती है। ब्राउज़र बंडल `Accept-Language` हेडर नहीं पढ़ता, इसके लिए सर्वर चाहिए। [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="दाएं से बाएं भाषाओं का समर्थन कैसे करें?">

चरण 8 में यह बताया गया है। `getHTMLTextDir` किसी दिए गए लोकेल के लिए `ltr`, `rtl`, या `auto` लौटाता है, जिससे आप सक्रिय लोकेल से रूट तत्व पर `lang` और `dir` बाइंड कर सकते हैं और अपनी तार्किक CSS विशेषताओं को बाकी संभालने दे सकते हैं।

</Question>
<Question title="क्या विज़िटर्स को प्रत्येक भाषा डाउनलोड करनी पड़ती है?">

नहीं, यदि आप ऐसा नहीं चाहते हैं। चरण 9 प्रति लोकेल शब्दकोशों की लेज़ी लोडिंग को कवर करता है, जिससे पृष्ठ एक भाषा लोड करता है और दूसरी भाषा केवल तभी लाता है जब विज़िटर भाषा बदलता है। देखें [डायनामिक शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)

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
