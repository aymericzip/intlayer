---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "useTrustedHTML Dokümantasyonu | angular-intlayer"
description: "Intlayer html() ve md() düğümlerini Angular’da [innerHTML] ile, özel etiketler için kendi bileşenlerinizle ve sanitizer uyarısı olmadan render edin."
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

# Angular Entegrasyonu: `useTrustedHTML` Dokümantasyonu

Angular’ın `[innerHTML]` sanitizer’ı `<Callout>` gibi özel etiketleri ve `id`, `style` ile `data-*` niteliklerini kaldırır. `useTrustedHTML`, sözlüklerinizdeki `html()` ve `md()` düğümlerini React gibi render eder: standart etiketler niteliklerini korur, özel etiketler bileşenlerinizle render edilir.

## Kullanım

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

`useTrustedHTML()` fonksiyonunu bir injection context içinde çağırın, örneğin bir alan başlatıcısında.

## Özel etiketler için bileşenler

Bir bileşen, etiketinin niteliklerini ve içeriğini (`children`, HTML olarak) alır ve HTML döndürür.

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

Bir bileşenin çıktısı güvenilir kabul edilir: yazdığı nitelik değerlerini escape edin. Bileşeni olmayan bir etiket yalnızca içeriğini korur.

Bileşenler Angular’ın dependency injection kurallarına uyar: altındaki tüm düğümlerde değiştirmek için onları bir bileşenin `providers` alanına yeniden kaydedin. `h2` veya `a` gibi standart etiketlerin yerine de geçebilirler.

## Güven modeli

- Yalnızca Intlayer’ın sözlüklerinizden oluşturduğu düğümler güvenilir kabul edilir. Bir API’den ya da formdan gelen bir string gibi başka her değer string olarak döner ve Angular onu her zamanki gibi temizler.
- Güvenilir düğümler de render edilmeden önce temizlenir: `<script>`, `<style>`, `<iframe>`, olay handler’ları (`onclick`) ve `javascript:` URL’leri kaldırılır.
- Kullanıcıların yazdığı HTML’i güvenli olarak işaretlemeden önce kendi allowlist’inizle filtreleyin.

## `.use()` düğümleri

`.use()` her çağrıda yeni bir düğüm döndürür. Template içinde çağrılırsa HTML her change detection’da yeniden render edilir. Düğümü bir `computed` içinde tutun:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Fonksiyon                                       | Açıklama                                                                                                                      |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Bir `html()` veya `md()` düğümünü `[innerHTML]` için render eden bir fonksiyon döndürür. Başka her değer string olarak döner. |
| `provideIntlayerHTMLComponents(components)`     | `html()` düğümlerinin özel etiketleri için bileşenleri kaydeder.                                                              |
| `provideIntlayerMarkdownComponents(components)` | `md()` düğümlerinin özel etiketleri için bileşenleri kaydeder.                                                                |

`useTrustedHTML` ve `provideIntlayerMarkdownComponents`, `angular-intlayer/markdown` üzerinden de dışa aktarılır.

Ayrıca [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md) ve [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/html.md) içerik dokümanlarına bakın.
