---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "इंसर्शन: अनुवादित कंटेंट में वेरिएबल"
description: "Intlayer के insert() नोड और {{placeholder}} से अनुवादित टेक्स्ट में डायनेमिक मान डालें, जिनके टाइप कंटेंट डिक्लेरेशन से आते हैं।"
keywords:
  - सम्मिलन
  - गतिशील कंटेंट
  - प्लेसहोल्डर
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON उदाहरण `$insert` key का उपयोग करते हैं, जो `nodeType` की जगह लेती है"
  - version: 8.0.0
    date: 2026-01-18
    changes: "सम्मिलन सामग्री का स्वचालित सजावट"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# सम्मिलन कंटेंट / Intlayer में सम्मिलन

## सम्मिलन कैसे काम करता है

`insert` फ़ंक्शन स्ट्रिंग में placeholders चिह्नित करता है, जैसे `{{name}}` या `{{age}}`, जिन्हें आपका एप्लिकेशन रनटाइम पर भरता है।

React Intlayer या Next Intlayer के साथ, हर placeholder के मान वाला ऑब्जेक्ट पास करें। Intlayer उन्हें बदलकर स्ट्रिंग रेंडर करता है।

## सम्मिलन कंटेंट सेटअप करना

insertions को एक content module में घोषित करें।

<Tabs>
  <Tab label="मैनुअल रैपिंग" value="manual-wrapping">
    `insert` फ़ंक्शन से insertion घोषित करें।

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert(
          "नमस्ते, मेरा नाम {{name}} है और मेरी उम्र {{age}} वर्ष है!"
        ),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "नमस्ते, मेरा नाम {{name}} है और मेरी उम्र {{age}} वर्ष है!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="स्वचालित पहचान" value="automatic-detection">
    `{{name}}` जैसे insertion संकेतकों वाली स्ट्रिंग्स को Intlayer अपने आप बदल देता है।

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "नमस्ते, मेरा नाम {{name}} है और मेरी उम्र {{age}} वर्ष है!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "नमस्ते, मेरा नाम {{name}} है और मेरी उम्र {{age}} वर्ष है!",
      },
    }
    ```

  </Tab>
</Tabs>

> `.content.json` और `.content.yaml` फ़ाइलों में, `$insert` key एक insertion declare करती है, जैसे TypeScript में `insert()` करता है। इसकी value एक string या ऐसा node होता है जो string बनाता है, जैसे `{ "$insert": { "$t": { … } } }`। [JSON और YAML में कंटेंट नोड्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#json-और-yaml-में-कंटेंट-नोड्स) देखें।

## React Intlayer के साथ Insertion Content का उपयोग करना

React कंपोनेंट में `react-intlayer` के `useIntlayer` से key पढ़ें, फिर हर placeholder को उसके मान से जोड़ने वाले ऑब्जेक्ट के साथ insertion को कॉल करें।

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* आउटपुट: "नमस्ते, मेरा नाम John है और मेरी उम्र 30 वर्ष है!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* आप विभिन्न मानों के साथ एक ही insertion को पुनः उपयोग कर सकते हैं */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Intlayer में translated string में variable कैसे जोड़ें?">

`t()` को `insert()` से wrap करें। हर भाषा placeholder को वहाँ रखती है जहाँ उसके grammar को ज़रूरत हो:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

अपने component में `greeting({ name: "Alice" })` call करें। तब TypeScript जानता है कि node को किन placeholder names की उम्मीद है।

</Question>

<Question title="अगर कोई placeholder value missing हो तो क्या होता है?">

Intlayer placeholder को empty string से बदल देता है, इसलिए braces screen पर नहीं दिखते, लेकिन वाक्य अजीब पढ़ा जा सकता है। TypeScript के साथ, generated types अपेक्षित placeholder names की list देते हैं और किसी को छोड़ने वाली call report करते हैं। API से आने वाली values runtime पर फिर भी `undefined` हो सकती हैं, इसलिए उन्हें pass करने से पहले एक default दें।

</Question>

</FAQ>

## अतिरिक्त संसाधन

संबंधित दस्तावेज़:

- [Intlayer CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [React Intlayer प्रलेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [Next Intlayer प्रलेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)
