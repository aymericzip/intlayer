---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Dokumentasi useTrustedHTML | angular-intlayer"
description: "Render node html() dan md() Intlayer di Angular dengan [innerHTML], dengan komponen Anda sendiri untuk tag kustom dan tanpa peringatan sanitizer."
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

# Integrasi Angular: Dokumentasi `useTrustedHTML`

Sanitizer `[innerHTML]` Angular membuang tag kustom seperti `<Callout>`, serta atribut `id`, `style`, dan `data-*`. `useTrustedHTML` merender node `html()` dan `md()` dari kamus Anda seperti React: tag standar mempertahankan atributnya, dan tag kustom dirender dengan komponen Anda.

## Penggunaan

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

Panggil `useTrustedHTML()` di dalam injection context, misalnya saat inisialisasi field.

## Komponen untuk tag kustom

Sebuah komponen menerima atribut tag-nya dan kontennya (`children`, sebagai HTML), lalu mengembalikan HTML.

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

Output komponen dianggap tepercaya: escape nilai atribut yang ditulisnya. Tag tanpa komponen hanya mempertahankan kontennya.

Komponen mengikuti dependency injection Angular: daftarkan ulang di `providers` sebuah komponen untuk menggantinya di semua node di bawahnya. Komponen juga bisa menggantikan tag standar, seperti `h2` atau `a`.

## Model kepercayaan

- Hanya node yang dibangun Intlayer dari kamus Anda yang dianggap tepercaya. Nilai lain, seperti string dari API atau formulir, dikembalikan sebagai string, dan Angular membersihkannya seperti biasa.
- Node tepercaya tetap dibersihkan sebelum dirender: `<script>`, `<style>`, `<iframe>`, event handler (`onclick`), dan URL `javascript:` dihapus.
- Untuk HTML yang diketik pengguna, filter dengan allowlist Anda sendiri sebelum menandainya sebagai aman.

## Node dari `.use()`

`.use()` mengembalikan node baru di setiap pemanggilan. Jika dipanggil di template, HTML dirender ulang di setiap change detection. Simpan node di dalam `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Fungsi                                          | Deskripsi                                                                                                            |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Mengembalikan fungsi yang merender node `html()` atau `md()` untuk `[innerHTML]`. Nilai lain kembali sebagai string. |
| `provideIntlayerHTMLComponents(components)`     | Mendaftarkan komponen untuk tag kustom node `html()`.                                                                |
| `provideIntlayerMarkdownComponents(components)` | Mendaftarkan komponen untuk tag kustom node `md()`.                                                                  |

`useTrustedHTML` dan `provideIntlayerMarkdownComponents` juga diekspor dari `angular-intlayer/markdown`.

Lihat juga dokumentasi konten [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/markdown.md) dan [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/dictionary/html.md).
