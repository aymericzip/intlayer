---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Function fetching: फ़ंक्शन से कंटेंट लोड करें"
description: "सिंक या असिंक फ़ंक्शन से Intlayer कंटेंट घोषित करें, जैसे बिल्ड के समय API से अनुवाद लाना।"
keywords:
  - फ़ंक्शन फ़ेचिंग
  - अंतरराष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# फ़ंक्शन फ़ेचिंग

कोई content फ़ील्ड synchronous या asynchronous फ़ंक्शन हो सकता है। Intlayer उसे build के समय चलाता है और परिणाम सहेजता है, जो JSON ऑब्जेक्ट या string, number जैसा सरल मान होना चाहिए।

> चेतावनी: फ़ंक्शन फ़ेचिंग वर्तमान में JSON सामग्री घोषणा और दूरस्थ सामग्री घोषणा फ़ाइलों में उपलब्ध नहीं है।

## फ़ंक्शन घोषणाएँ

एक synchronous फ़ंक्शन:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "यह सामग्री एक फ़ंक्शन द्वारा प्रस्तुत की गई है",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "यह सामग्री एक फ़ंक्शन द्वारा प्रस्तुत की गई है"
  }
}
```

`text` फ़ंक्शन एक string लौटाता है। इसे React में `react-intlayer` जैसे interpreter पैकेज से रेंडर करें।

## असिंक्रोनस फ़ंक्शन फ़ेचिंग

asynchronous फ़ंक्शन बाहरी स्रोत से डेटा ला सकता है या mock डेटा लौटा सकता है।

यह server fetch का अनुकरण करता है:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // सर्वर से डेटा प्राप्त करने का अनुकरण करने के लिए 200ms प्रतीक्षा करें
  return await setTimeout(200).then(() => "यह सामग्री सर्वर से प्राप्त की गई है");
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
JSON फ़ाइल से सामग्री प्राप्त करने का कोई तरीका नहीं है, इसके बजाय .ts या .js फ़ाइल का उपयोग करें
```

`fakeFetch` server के response समय की नकल करने के लिए रुकता है। Intlayer इसे चलाकर परिणाम को `text` की सामग्री बनाता है।

## रिमोट सामग्री प्राप्त करना

आप content फ़ील्ड को सीधे promise भी दे सकते हैं। Intlayer dictionaries बनाते समय उसकी प्रतीक्षा करता है और प्राप्त मान को inline करता है:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
JSON फ़ाइल से सामग्री प्राप्त करने का कोई तरीका नहीं है, इसके बजाय .ts या .js फ़ाइल का उपयोग करें
```

> अनुरोध बिल्ड समय पर चलता है, इसलिए प्राप्त डेटा डिक्शनरी में एम्बेड किया गया एक स्नैपशॉट होता है। इसे ताज़ा करने के लिए अपनी डिक्शनरी दोबारा बनाएं।

## React घटकों में फ़ंक्शन-आधारित सामग्री का उपयोग करना

React कंपोनेंट में `react-intlayer` से `useIntlayer` को content ID के साथ कॉल करें:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* आउटपुट: यह एक फ़ंक्शन द्वारा प्रस्तुत सामग्री है */}
      <p>{asyncFunctionContent.text}</p>
      {/* आउटपुट: यह सर्वर से प्राप्त सामग्री है */}
    </div>
  );
};

export default MyComponent;
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="API से fetch किए गए translations को refresh कैसे करें?">

dictionaries दोबारा build करें, जैसे `npx intlayer build` से, या redeploy करें। function build के दौरान चलता है और उसका result एक snapshot होता है, इसलिए आपके API का बदलाव चल रहे app तक नहीं पहुँचता। अगर editors को deploy के बिना बदलाव publish करने हों, तो Intlayer Studio के साथ [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) इस्तेमाल करें।

</Question>

<Question title="क्या content function को current locale मिल सकता है?">

नहीं। Intlayer इसे dictionary के लिए एक बार, बिना arguments के call करता है। हर भाषा वाला एक `t()` node return करें, और पढ़ने वाला component सही भाषा चुन लेता है।

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="क्या content function के अंदर API key इस्तेमाल कर सकते हैं?">

हाँ, इसे `process.env` से पढ़ें। function उस machine पर Node.js में चलता है जो dictionaries build करती है, और सिर्फ़ उसकी return value store होती है, इसलिए key client bundle तक नहीं पहुँचती जब तक आप उसे return न करें। पक्का करें कि variable आपके CI या hosting के build environment में भी define हो।

</Question>

<Question title="अगर build के दौरान API request fail हो जाए तो क्या होता है?">

अगर function throw करता है या promise reject होता है, तो Intlayer error log करता है और उस dictionary को, उसके static fields समेत, छोड़ देता है। जब content हमेशा मौजूद रहना ज़रूरी हो, तो function के अंदर errors catch करें और fallback text return करें। HTTP status भी check करें, क्योंकि `fetch` 404 या 500 पर reject नहीं होता।

</Question>

</FAQ>
