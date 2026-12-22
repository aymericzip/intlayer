---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "useTrustedHTML डॉक्यूमेंटेशन | angular-intlayer"
description: "Angular में Intlayer के html() और md() नोड को [innerHTML] से रेंडर करें, कस्टम टैग के लिए अपने कंपोनेंट के साथ और बिना sanitizer चेतावनी के।"
keywords:
  - useTrustedHTML
  - provideIntlayerHTMLComponents
  - provideIntlayerMarkdownComponents
  - innerHTML
  - Markdown
  - HTML
  - Angular
  - Intlayer
slugs:
  - doc
  - packages
  - angular-intlayer
  - useTrustedHTML
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents"
author: aymericzip
---

# Angular इंटीग्रेशन: `useTrustedHTML` डॉक्यूमेंटेशन

Angular का `[innerHTML]` sanitizer `<Callout>` जैसे कस्टम टैग और `id`, `style` व `data-*` एट्रिब्यूट हटा देता है। `useTrustedHTML` आपकी डिक्शनरी के `html()` और `md()` नोड को React की तरह रेंडर करता है: स्टैंडर्ड टैग अपने एट्रिब्यूट रखते हैं, और कस्टम टैग आपके कंपोनेंट से रेंडर होते हैं।

## उपयोग

```typescript fileName="article.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";
import { useTrustedHTML } from "angular-intlayer/html";

@Component({
  selector: "app-article",
  template: `<div [innerHTML]="renderHTML(content().article)"></div>`,
})
export class ArticleComponent {
  content = useIntlayer("article");
  renderHTML = useTrustedHTML();
}
```

`useTrustedHTML()` को injection context में कॉल करें, जैसे किसी फ़ील्ड को इनिशियलाइज़ करते समय।

## कस्टम टैग के लिए कंपोनेंट

कंपोनेंट अपने टैग के एट्रिब्यूट और उसका कंटेंट (`children`, HTML के रूप में) लेता है, और HTML लौटाता है।

```typescript fileName="app.config.ts"
import type { ApplicationConfig } from "@angular/core";
import { provideIntlayer } from "angular-intlayer";
import { provideIntlayerHTMLComponents } from "angular-intlayer/html";
import { provideIntlayerMarkdownComponents } from "angular-intlayer/markdown";

export const appConfig: ApplicationConfig = {
  providers: [
    provideIntlayer(),
    // Custom tags of md() nodes, such as <Callout>
    provideIntlayerMarkdownComponents({
      Callout: ({ children }) => `<aside class="callout">${children}</aside>`,
    }),
    // Custom tags of html() nodes, such as <PlanLink plan="pro">
    provideIntlayerHTMLComponents({
      PlanLink: ({ plan, children }) =>
        `<a href="/pricing#${String(plan)}">${children}</a>`,
    }),
  ],
};
```

कंपोनेंट का आउटपुट भरोसेमंद माना जाता है: वह जो एट्रिब्यूट वैल्यू लिखता है उन्हें escape करें। बिना कंपोनेंट वाला टैग सिर्फ़ अपना कंटेंट रखता है।

कंपोनेंट Angular के dependency injection का पालन करते हैं: किसी कंपोनेंट के `providers` में इन्हें फिर से रजिस्टर करें, ताकि उसके नीचे के सभी नोड में ये बदल जाएँ। ये `h2` या `a` जैसे स्टैंडर्ड टैग भी बदल सकते हैं।

## भरोसे का मॉडल

- सिर्फ़ वही नोड भरोसेमंद हैं जिन्हें Intlayer आपकी डिक्शनरी से बनाता है। कोई और वैल्यू, जैसे API या फ़ॉर्म से आई string, string के रूप में लौटती है, और Angular उसे हमेशा की तरह साफ़ करता है।
- भरोसेमंद नोड भी रेंडर से पहले साफ़ किए जाते हैं: `<script>`, `<style>`, `<iframe>`, इवेंट हैंडलर (`onclick`) और `javascript:` URL हटा दिए जाते हैं।
- यूज़र के लिखे HTML को सुरक्षित मार्क करने से पहले अपनी allowlist से फ़िल्टर करें।

## `.use()` के नोड

`.use()` हर कॉल पर नया नोड लौटाता है। टेम्पलेट में कॉल करने पर यह हर change detection पर HTML फिर से रेंडर करता है। नोड को `computed` में रखें:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| फ़ंक्शन                                            | विवरण                                                                                                           |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | एक फ़ंक्शन लौटाता है जो `html()` या `md()` नोड को `[innerHTML]` के लिए रेंडर करता है। कोई और वैल्यू string के रूप में लौटती है। |
| `provideIntlayerHTMLComponents(components)`     | `html()` नोड के कस्टम टैग के कंपोनेंट रजिस्टर करता है।                                                                   |
| `provideIntlayerMarkdownComponents(components)` | `md()` नोड के कस्टम टैग के कंपोनेंट रजिस्टर करता है।                                                                     |

`useTrustedHTML` और `provideIntlayerMarkdownComponents` को `angular-intlayer/markdown` से भी export किया जाता है।

[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md) और [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/html.md) कंटेंट डॉक्यूमेंटेशन भी देखें।
