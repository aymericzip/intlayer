---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "डायनेमिक डिक्शनरी: कलेक्शन और वेरिएंट"
description: Intlayer की डायनेमिक डिक्शनरी सुविधाओं, कलेक्शन और वैरिएंट, का अवलोकन, लचीली, रनटाइम-संचालित i18n सामग्री बनाने के लिए।
keywords:
  - डायनेमिक डिक्शनरी
  - कलेक्शन
  - वैरिएंट
  - Intlayer
  - अंतर्राष्ट्रीयकरण
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "build ऑप्टिमाइज़ेशन और लोडिंग व्यवहार जोड़ा"
  - version: 9.1.0
    date: 2026-06-26
    changes: "डायनेमिक रिकॉर्ड को वैरिएंट में मिला दिया गया, अब `variant` एक स्ट्रिंग या ऑब्जेक्ट स्वीकार करता है"
  - version: 9.0.0
    date: 2026-06-12
    changes: "डायनेमिक डिक्शनरी सुविधा का रिलीज़"
author: aymericzip
---

# डायनेमिक डिक्शनरी

दो top-level metadata फ़ील्ड से एक key एक से अधिक static dictionary रख सकती है। इन्हें content फ़ाइल में बिना wrapper फ़ंक्शन के घोषित करें।

| सुविधा                                                                                                      | मेटाडेटा फ़ील्ड                             | `useIntlayer` में सेलेक्टर                           |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------- |
| [कलेक्शन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/collections.md) | `item: N`                               | `{ item: N }`                                   |
| [वैरिएंट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md)    | `variant: "name"` _या_ `variant: { … }` | `{ variant: "name" }` _या_ `{ variant: { … } }` |

दोनों locale argument के साथ काम करते हैं और `importMode` से lazy loading का समर्थन करते हैं।

## कब किसका उपयोग करें

- **कलेक्शन**: अलग-अलग फ़ाइलों में प्रबंधित आइटम की क्रमबद्ध सूची (FAQ प्रविष्टियाँ, ब्लॉग पोस्ट, उत्पाद)।
- **वैरिएंट**: नामित या संरचित सामग्री विकल्प:
  - A/B परीक्षण, मौसमी बैनर या फ़ीचर फ़्लैग के लिए एक **स्ट्रिंग** वैरिएंट;
  - Studio रिकॉर्ड, उपयोगकर्ता-विशिष्ट सामग्री, या फ़ील्ड के सेट द्वारा संबोधित किसी भी सामग्री के लिए एक **ऑब्जेक्ट** वैरिएंट (पूर्व "डायनेमिक रिकॉर्ड")।

> record-key वाली सामग्री का पुराना `meta` फ़ील्ड अब `variant` का हिस्सा है: `variant` को **object** दें।

## सेलेक्टर असंदिग्धीकरण

एक key दोनों घोषित कर सकती है (जैसे ऐसा collection जिसके हर item का variant हो)। resolve होने का क्रम:

```
variant → item
```

इस प्रकार, किसी variant × item key पर `{ variant: "promo" }` सभी promo आइटम को एक array के रूप में लौटाता है, और `{ item: 2 }` जोड़ने से यह एक ही प्रविष्टि तक सीमित हो जाता है।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या कई content files एक ही dictionary key share कर सकती हैं?">

हाँ। एक ही `key` वाली plain files एक dictionary में merge हो जाती हैं, और conflict होने पर `priority` तय करता है कि कौन सी value जीतेगी। `item` या `variant` जोड़ने पर files अलग रहती हैं: `item` एक list बनाता है जिसे आप पूरा या एक-एक entry करके पढ़ते हैं, और `variant` ऐसे alternatives देता है जिनमें से एक select होता है।

</Question>

<Question title="React या Next.js में database ID से translated content कैसे load करें?">

दोनों fields काम करते हैं। जब records एक list बनाते हों, जैसे products या posts, तो `item: "<record id>"` इस्तेमाल करें और `useIntlayer("products", { item: id })` से एक पढ़ें। जब कई fields मिलकर किसी entry को पहचानें, जैसे `{ id, userId }`, तो object `variant` इस्तेमाल करें। unknown ID `null` return करती है। [collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/collections.md) देखें।

</Question>

</FAQ>
