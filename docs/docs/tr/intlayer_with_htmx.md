---
createdAt: 2026-08-29
updatedAt: 2026-12-23
priority: 9
title: "htmx i18n - Uygulamanızı çevirmek için kapsamlı rehber"
description: "htmx ile Intlayer: çevrilmiş HTML parçalarını sunucuda render edin, her istekte locale algılayın ve SPA olmadan dil değiştirin."
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - htmx
  - Hypermedia
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - htmx
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` ve `compiler.output` yerine içerik kurallarını kullanın"
  - version: 9.4.1
    date: 2026-08-29
    changes: "Initial history"
author: aymericzip
---

# Intlayer kullanarak htmx uygulamanızı çevirin

htmx kendi içeriğini render etmez: her etiketi sunucunuz üretir ve her swap ayrı bir HTTP isteğidir. Bu yüzden htmx uygulamasında i18n sunucunun işidir. Her istekte locale'i çözün ve her fragment'ı o locale ile render edin.

Intlayer'ın backend entegrasyonları locale'i her istekte algılar ve bildirdiğiniz içeriği HTML'i oluşturan handler'a verir.

## İçindekiler

<TOC/>

## htmx uygulamasında i18n'nin üç kuralı

<AccordionGroup>
<Accordion header="Locale her istekte çözülmeli, sadece ilkinde değil">

Tek bir sayfa onlarca swap tetikleyebilir; her biri sayfayı hatırlamayan yeni bir istektir. Locale ilk render'da atanan bir değişkende tutulursa, sonraki fragment'lar varsayılan dile döner.

Intlayer middleware, yerel ayarı istek kendisinden çözer, bu nedenle onuncu dakikada sunulan bir fragment, sıfırıncı dakikada sunulan sayfa ile aynı dilde cevap verir.

</Accordion>
<Accordion header="İstek ile yerel ayar seyahat etmelidir">

Tarayıcı, htmx istekleri dahil her istekte bir cookie (`INTLAYER_LOCALE`) gönderir. `hx-headers` özniteliğiyle bir başlık (`x-intlayer-locale`) da ekleyebilirsiniz. İkisi de varsayılan olarak okunur.

</Accordion>
<Accordion header="Değiştirilen HTML hala HTML'dir">

Bir fragment'a yerleştirilen çeviri değeri markup'tır. `<` içeren bir çeviri belgeyi bozmasın diye onu her dinamik değer gibi escape edin.

</Accordion>
</AccordionGroup>

## Adım Adım Rehber

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-htmx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer kullanarak uygulamanızı uluslararasılaştırma"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

GitHub'ta [Uygulama Şablonu](https://github.com/aymericzip/intlayer-htmx-template) sayfasına bakın.

<Steps>
<Step number={1} title="Bağımlılıkları Yükleyin">

`intlayer` ve sunucunuz için entegrasyonu yükleyin.

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```bash packageManager="npm"
npm install intlayer express-intlayer cookie-parser
```

```bash packageManager="pnpm"
pnpm add intlayer express-intlayer cookie-parser
```

```bash packageManager="yarn"
yarn add intlayer express-intlayer cookie-parser
```

```bash packageManager="bun"
bun add intlayer express-intlayer cookie-parser
```

  </Tab>
  <Tab label="Fastify" value="fastify">

```bash packageManager="npm"
npm install intlayer fastify-intlayer @fastify/cookie @fastify/formbody
```

```bash packageManager="pnpm"
pnpm add intlayer fastify-intlayer @fastify/cookie @fastify/formbody
```

```bash packageManager="yarn"
yarn add intlayer fastify-intlayer @fastify/cookie @fastify/formbody
```

```bash packageManager="bun"
bun add intlayer fastify-intlayer @fastify/cookie @fastify/formbody
```

  </Tab>
  <Tab label="Hono" value="hono">

```bash packageManager="npm"
npm install intlayer hono-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer hono-intlayer
```

```bash packageManager="yarn"
yarn add intlayer hono-intlayer
```

```bash packageManager="bun"
bun add intlayer hono-intlayer
```

  </Tab>
  <Tab label="Elysia" value="elysia">

```bash packageManager="npm"
npm install intlayer elysia-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer elysia-intlayer
```

```bash packageManager="yarn"
yarn add intlayer elysia-intlayer
```

```bash packageManager="bun"
bun add intlayer elysia-intlayer
```

  </Tab>
</Tabs>

> Express ve Fastify'de cookie parser'larını da yükleyin. Intlayer onlar olmadan ham `Cookie` başlığını okuyabilir, ancak 7. adımdaki `reply.setCookie` için `@fastify/cookie` gerekir. Hono ve Elysia cookie'leri yerel olarak ayrıştırır.

htmx'in kendisi, adım 4'te eklenen tek bir script tag'idir.

</Step>
<Step number={2} title="Projenizin Konfigürasyonu">

Proje kökinizde bir `intlayer.config.ts` dosyası oluşturun:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.ARABIC],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Konfigürasyonun tam seçenekleri için [yapılandırma belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakın.

- [yapılandırma belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Step>
<Step number={3} title="İçeriğinizi Bildirin">

Sunucunun oluşturacağı tüm etiketleri bildirin; bunlar yalnızca bir fragment içinde görünen etiketleri de içerir:

```typescript fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    pageTitle: "Intlayer + htmx",

    localeLabel: t({
      tr: "Dil",
      en: "Language",
      fr: "Langue",
      es: "Idioma",
      ar: "اللغة",
    }),

    cartSummary: insert(
      t({
        tr: "Sepetinizde yer alan ürünler: {{count}}",
        en: "Items in your cart: {{count}}",
        fr: "Articles dans votre panier : {{count}}",
        es: "Artículos en tu carrito: {{count}}",
        ar: "المنتجات في سلتك: {{count}}",
      })
    ),

    addItem: t({
      tr: "Bir öğe ekle",
      en: "Add an item",
      fr: "Ajouter un article",
      es: "Añadir un artículo",
      ar: "أضف منتجًا",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> İçerik bildirimleri uygulamanızın herhangi bir yerinde bulunabilir: tüm `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` dosyaları okunur. [İçerik bildirimi dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bakın.

- [içerik bildirimi belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

</Step>
<Step number={4} title="Intlayer middleware'ini kaydet">

Middleware, her isteğin locale'ini çözer ve handler'larınıza açığa çıkarır.

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import cookieParser from "cookie-parser";
import express from "express";
import { intlayer } from "express-intlayer";

const app = express();

// `express-intlayer` `req.cookies` okuyabilsin diye önce cookie parser'ı çalıştırın.
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));
app.use(intlayer());
```

Çözümlenen locale `res.locals.locale` üzerindedir.

  </Tab>
  <Tab label="Fastify" value="fastify">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import cookie from "@fastify/cookie";
import formbody from "@fastify/formbody";
import Fastify from "fastify";
import { intlayer } from "fastify-intlayer";

const fastify = Fastify();

await fastify.register(cookie);
await fastify.register(formbody);
await fastify.register(intlayer);
```

Çözümlenen yerel ayar `req.intlayer.locale` üzerindedir.

  </Tab>
  <Tab label="Hono" value="hono">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { Hono } from "hono";
import { intlayer } from "hono-intlayer";
import type { Locale } from "intlayer";

const app = new Hono<{ Variables: { locale: Locale } }>();

app.use("*", intlayer());
```

Çözümlenen yerel ayar `c.get("locale")` üzerindedir.

  </Tab>
  <Tab label="Elysia" value="elysia">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { Elysia } from "elysia";
import { intlayer } from "elysia-intlayer";

const app = new Elysia().use(intlayer());
```

Çözümlenen locale, route context'inde `intlayer!.locale` üzerindedir.

  </Tab>
</Tabs>

Varsayılan olarak locale, `INTLAYER_LOCALE` cookie'sinden, sonra `x-intlayer-locale` header'ından, sonra `Accept-Language` görüşmesinden alınır.

</Step>
<Step number={5} title="İstek locale'i ile fragment'ları render edin">

Fragment renderer'larını locale'in saf fonksiyonları olarak yazın ve middleware'in çözdüğü locale'i onlara verin. Böylece her sunucuda her fragment kendi isteğine bağlı kalır.

```typescript fileName="src/views.ts" codeFormat={["typescript", "esm"]}
import { getIntlayer, type Locale } from "intlayer";
import { currency } from "intlayer/format";

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Çevirilen bir değeri markup'tan çıkamaması için escape eder. */
const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (character) => HTML_ENTITIES[character] ?? character
  );

export const renderCart = (locale: Locale, itemCount: number): string => {
  const content = getIntlayer("app", locale);

  return `<section id="cart">
  <p>${escapeHtml(String(content.cartSummary({ count: itemCount })))}</p>
  <p>${escapeHtml(currency(itemCount * 12.5, { locale, currency: "EUR" }))}</p>
  <button
    hx-post="/cart/items"
    hx-vals='{"itemCount": ${itemCount}}'
    hx-target="#cart"
    hx-swap="outerHTML"
  >${escapeHtml(String(content.addItem))}</button>
</section>`;
};
```

Bunu bir route'tan sunun:

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
app.post("/cart/items", (req, res) => {
  const itemCount = Number(req.body?.itemCount ?? 0) + 1;

  res.type("html").send(renderCart(res.locals.locale, itemCount));
});
```

  </Tab>
  <Tab label="Fastify" value="fastify">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
fastify.post("/cart/items", async (req, reply) => {
  const itemCount =
    Number((req.body as { itemCount?: string })?.itemCount ?? 0) + 1;

  return reply
    .type("text/html")
    .send(renderCart(req.intlayer.locale, itemCount));
});
```

  </Tab>
  <Tab label="Hono" value="hono">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
app.post("/cart/items", async (c) => {
  const body = await c.req.parseBody();
  const itemCount = Number(body["itemCount"] ?? 0) + 1;

  return c.html(renderCart(c.get("locale"), itemCount));
});
```

  </Tab>
  <Tab label="Elysia" value="elysia">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
app.post("/cart/items", ({ body, intlayer }) => {
  const itemCount =
    Number((body as { itemCount?: string })?.itemCount ?? 0) + 1;

  return new Response(renderCart(intlayer!.locale, itemCount), {
    headers: { "content-type": "text/html" },
  });
});
```

  </Tab>
</Tabs>

Aynı fragment artık `fr` diyen bir ziyaretçi için Fransızca, `ar` diyen bir ziyaretçi için Arapça olarak yanıt veriyor, çağrı işaretlemesinde herhangi bir değişiklik olmaksızın.

</Step>
<Step number={6} title="İlk sayfayı sunun">

Dil değiştirici (7. adım) için `<body>` öğesini ayrı render edin, sonra htmx'i yükleyen belgeye yerleştirin:

```typescript fileName="src/views.ts" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir, getIntlayer, type Locale } from "intlayer";

export const renderBody = (locale: Locale, itemCount: number): string => {
  const content = getIntlayer("app", locale);

  return `<body>
  <main lang="${locale}" dir="${getHTMLTextDir(locale)}">
    <h1>${escapeHtml(String(content.pageTitle))}</h1>
    ${renderLocaleSwitcher(locale)}
    ${renderCart(locale, itemCount)}
  </main>
</body>`;
};

export const renderPage = (locale: Locale, itemCount: number): string =>
  `<!doctype html>
<html lang="${locale}" dir="${getHTMLTextDir(locale)}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(String(getIntlayer("app", locale).pageTitle))}</title>
  <script src="https://unpkg.com/htmx.org@2.0.4"></script>
</head>
${renderBody(locale, itemCount)}
</html>`;
```

`getHTMLTextDir`, locale için `ltr`, `rtl` veya `auto` döndürür, bu da Arapça ve İbranice'nin doğru şekilde düzenlenmesini sağlar.

</Step>
<Step number={7} title="Dili değiştir">

Sunucu seçimi middleware'in okuduğu cookie'de saklar, ardından sayfayı yeni locale ile döndürür.

Anahtarı bir `select` olarak işleyin ve tüm `<body>`'yi değiştirecek şekilde kendinizi gönderip takas edin, böylece statik etiketleriniz de değişsin:

```typescript fileName="src/views.ts" codeFormat={["typescript", "esm"]}
import { getIntlayer, getLocaleName, type Locale, locales } from "intlayer";

const renderLocaleSwitcher = (locale: Locale): string => {
  const content = getIntlayer("app", locale);

  const options = locales
    .map(
      (availableLocale: Locale) =>
        `<option value="${availableLocale}"${availableLocale === locale ? " selected" : ""}>${escapeHtml(getLocaleName(availableLocale, locale))}</option>`
    )
    .join("");

  return `<form>
  <label for="locale">${escapeHtml(String(content.localeLabel))}</label>
  <select
    id="locale"
    name="locale"
    hx-post="/locale"
    hx-trigger="change"
    hx-target="body"
    hx-swap="outerHTML"
  >${options}</select>
</form>`;
};
```

> `getLocaleName(availableLocale, locale)` her dilde mevcut olan dili yazar. Bunun yerine her birini kendi dilinde yazmak için ikinci bir argüman iletmeyin.

POST'u, değeri doğrulayarak, cookie'yi ayarlayarak ve yeni body'yi döndürerek işleyin:

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { isDeclaredLocale } from "intlayer";

app.post("/locale", (req, res) => {
  const requestedLocale = String(req.body?.locale);

  if (!isDeclaredLocale(requestedLocale)) {
    res.status(400).send("Unknown locale");
    return;
  }

  res.cookie("INTLAYER_LOCALE", requestedLocale, {
    sameSite: "lax",
    path: "/",
  });
  res.type("html").send(renderBody(requestedLocale, 0));
});
```

  </Tab>
  <Tab label="Fastify" value="fastify">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { isDeclaredLocale } from "intlayer";

fastify.post("/locale", async (req, reply) => {
  const requestedLocale = String((req.body as { locale?: string })?.locale);

  if (!isDeclaredLocale(requestedLocale)) {
    return reply.status(400).send("Unknown locale");
  }

  return reply
    .setCookie("INTLAYER_LOCALE", requestedLocale, {
      sameSite: "lax",
      path: "/",
    })
    .type("text/html")
    .send(renderBody(requestedLocale, 0));
});
```

  </Tab>
  <Tab label="Hono" value="hono">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { setCookie } from "hono/cookie";
import { isDeclaredLocale } from "intlayer";

app.post("/locale", async (c) => {
  const body = await c.req.parseBody();
  // İstenen locale'i body'den al
  const requestedLocale = String(body["locale"]);

  if (!isDeclaredLocale(requestedLocale)) {
    return c.text("Unknown locale", 400);
  }

  setCookie(c, "INTLAYER_LOCALE", requestedLocale, {
    sameSite: "Lax",
    path: "/",
  });
  return c.html(renderBody(requestedLocale, 0));
});
```

  </Tab>
  <Tab label="Elysia" value="elysia">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { isDeclaredLocale } from "intlayer";

app.post("/locale", ({ body, cookie, status }) => {
  const requestedLocale = String((body as { locale?: string })?.locale);

  // Yerel ayarın bildirilmiş bir yerel ayar olup olmadığını kontrol et
  if (!isDeclaredLocale(requestedLocale)) {
    return status(400, "Unknown locale");
  }

  // INTLAYER_LOCALE cookie'sini ayarla
  cookie["INTLAYER_LOCALE"]!.set({
    value: requestedLocale,
    sameSite: "lax",
    path: "/",
  });

  // Yanıt olarak HTML gövdesini döndür
  return new Response(renderBody(requestedLocale, 0), {
    headers: { "content-type": "text/html" },
  });
});
```

  </Tab>
</Tabs>

> `isDeclaredLocale`, keyfi bir string'i yapılandırılmış yerel ayarlarınızdan birine daraltır, bu nedenle beklenmeyen bir değer hiçbir zaman rendererlarınıza ulaşmaz.

</Step>
<Step number={8} title="Swap sonrasında lang ve dir'i senkronize tut" isOptional={true}>

htmx `<body>` içindekileri değiştirir, `<body>` veya `<html>` özniteliklerini değil. `lang` ve `dir` özniteliklerini `<main>` üzerine koyun ve her swap'tan sonra head'deki bir script ile kök öğeye kopyalayın:

```html fileName="src/views.ts"
<script>
  document.addEventListener("htmx:afterSwap", () => {
    const { lang, dir } = document.querySelector("main");
    Object.assign(document.documentElement, { lang, dir });
  });
</script>
```

Bunu yapmazsanız Arapçaya geçişte sayfa soldan sağa düzende kalır; yardımcı teknolojiler ve crawler'lar da önceki dili görmeye devam eder.

</Step>
<Step number={9} title="Cookie yerine locale'i header olarak gönder" isOptional={true}>

Bir cookie size uygun değilse, bir üst öğedeki `hx-headers` ile her htmx isteğine locale'i ekleyin. Alt öğeler bunu miras alır:

```html
<body hx-headers='{"x-intlayer-locale": "fr"}'>
  ...
</body>
```

Middleware varsayılan olarak `x-intlayer-locale` okur. Her iki taşıyıcıyı da yapılandırmanızda yeniden adlandırabilirsiniz:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Diğer yapılandırma seçenekleri
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

</Step>

</Steps>

### TypeScript'i Yapılandırın

Otomatik oluşturulan tipleri dahil edin; böylece bildirilmemiş bir anahtar çalışma zamanında boş string değil, derleme hatası olur.

![home.content.ts içinde TypeScript hatası: en çevirisi eksik](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

```json5 fileName="tsconfig.json"
{
  // ... Mevcut TypeScript konfigürasyonlarınız
  "include": [
    // ... Mevcut TypeScript konfigürasyonlarınız
    ".intlayer/**/*.ts", // Otomatik olarak oluşturulan türleri ekleyin
  ],
}
```

### Git Konfigürasyonu

Intlayer'ın oluşturduğu dosyaları yok sayın:

```plaintext fileName=".gitignore"
# Intlayer tarafından oluşturulan dosyaları yok sayın
.intlayer
```

### VS Code Uzantısı

Resmi **Intlayer VS Code Extension** eklentisini yükleyin:

- [VS Code Marketplace'ten Yükleyin](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Bu extension şunları sağlar:

- **Çeviri anahtarları için otomatik tamamlama**.
- **Eksik çeviriler için gerçek zamanlı hata algılama**.
- **Çevrilmiş içeriğin satır içi önizlemeleri**.
- **Çevirileri kolayca oluşturmak ve güncellemek için hızlı eylemler**.

![Home.tsx içindeki useIntlayer üzerinde F12, home.content.ts içerik dosyasını açar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

[Intlayer VS Code Extension dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) bakın.

- [Intlayer VS Code Extension belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

### Daha İleri Gidin

İçeriğinizi [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) ile dışarı alın; çevirmenler metinleri deployment olmadan değiştirsin.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Değiştirilen fragmentim neden yanlış dilde geri geliyor?">

Fragment isteği locale taşımıyordu. Her htmx isteği onu `INTLAYER_LOCALE` cookie'sinde veya `hx-headers` ile ayarlanan `x-intlayer-locale` başlığında taşımalıdır. İkisi de yoksa locale `Accept-Language`'den gelir.

</Question>
<Question title="Locale'i `getIntlayer`'e geçirmeli miyim yoksa request context'ine güvenmeli miyim?">

Verin. Entegrasyonlar çözülen locale'i sunar (`res.locals.locale`, `req.intlayer.locale`, `c.get("locale")`, `intlayer!.locale`) ve bunu `getIntlayer`'a vermek her renderer'ı bir locale'in saf fonksiyonu olarak tutar: test etmesi daha kolay, başka bir sunucuya taşınabilir.

</Question>
<Question title="htmx'in yanında client side i18n kütüphanesine ihtiyacım var mı?">

Hayır. Ziyaretçinin gördüğü her şeyi sunucu üretir; istemciye katalog gönderilmez ve i18n sayfa ağırlığına neredeyse hiçbir şey eklemez.

</Question>
<Question title="URL'yi de lokalize etmek için SEO açısından nasıl yapabilirim?">

Sayfaları locale önekiyle (`/fr/cart`) sunun. Tam sayfa render'ında locale'i cookie yerine route handler'daki yoldan okuyun. Fragment'lar cookie veya başlığı kullanmaya devam edebilir. Yönlendirme seçenekleri için [yapılandırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) ve [özel URL rewrite](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_url_rewrites.md) sayfalarına bakın.

- [konfigürasyon](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [özel URL yeniden yazımları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_url_rewrites.md)

</Question>
<Question title="Sağdan sola dilleri nasıl işleyebilirim?">

`getHTMLTextDir(locale)` `ltr`, `rtl` veya `auto` döndürür. İlk render için belgeye ayarlayın ve adım 8'in gösterdiği gibi bir takas sonrasında yeniden uygulayın. CSS mantıksal özellikleri kullanın (`margin-left` yerine `margin-inline-start`) böylece düzeniniz buna uyar.

</Question>
<Question title="Çevrilmiş değerleri kaçış karakteri ile işlemek zorunda mıyım?">

Evet, bir şablon dizesine interpolate ettiğiniz herhangi bir şey için, diğer dinamik değerler gibi tam olarak aynı şekilde. Intlayer Studio'dan veya çevirmen tarafından gelen içerik kontrol ettiğiniz markup değildir. Adım 5 minimal bir escaper göstermektedir.

</Question>
<Question title="Aynı içerik API yanıtlarıma da hizmet verebilir mi?">

Evet. Her handler `t()` ve `getIntlayer()` çağırabilir; böylece toast'taki hata ile fragment'taki etiket aynı bildirilmiş içerikten gelir. [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_express.md), [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_fastify.md), [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_hono.md) ve [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_elysia.md) kılavuzlarına bakın.

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_express.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_hono.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_elysia.md)

</Question>
<Question title="İçeriği key by key taşımak zorunda mıyım?">

Hayır. `npx intlayer extract` kullanıcıya görünen string'leri kaynak dosyalarınızdan her birinin yanındaki bir `.content` dosyasına çıkarır; string'leri tek tek kopyalamak yerine bir diff incelersiniz. [extract komutuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md) bakın.

- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı tutabilir miyim?">

Evet. [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md) sizin `/messages/{locale}/{namespace}.json` dosyalarınızı gerçeğin kaynağı olarak tutar ve her iki yönde de bunlardan Intlayer sözlükleri oluşturur. Bir [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) gettext kataloğu için aynısını yapar ve [locale başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md) içeriği locales'i bir dosyada gruplamak yerine dile göre bölmenizi sağlar.

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)
- [locale başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

</Question>
<Question title="Uygulamayı AI ile otomatik olarak nasıl çevirebilirim?">

`npx intlayer fill` komutunu çalıştırın; bu komut, kendi provider'ınız ve API anahtarınızı kullanarak seçtiğiniz LLM ile eksik çevirileri doldurur. Branch'de yapılan içeriği çevirmek için `--git-diff` ekleyin. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) ve [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

</Question>
<Question title="Intlayer cinsiyet, koşullar ve interpole edilmiş değerleri destekliyor mu?">

Evet: [cinsiyet tabanlı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md), koşullar, [numaralandırmalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md), [eklemeler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md) enterpolasyonlu değerler için ve [formatlayıcılar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md) sayılar, tarihler ve para birimler için.

- [cinsiyet tabanlı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)
- [numaralandırmalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md)
- [eklemeler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [formatlayıcılar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş parça, hepsi isteğe bağlı:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir anahtardan onu tanımlayan içerik dosyasına atla, bir dosyadan içerik çıkart ve komut paletinden build, fill, test, push ve pull komutlarını çalıştır.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP konuşan herhangi bir editörde aynı farkındalık, tanıma git, çevrilen değerin hover önizlemesi, anahtarların otomatik tamamlanması ve bir anahtarın hiçbir yerde tanımlanmadığı durumlarda uyarı.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye açığa çıkart.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklanmış beceriler.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` sabit kodlanmış stringleri işaretler.

</Question>
<Question title="Intlayer ücretsiz ve açık kaynak mı?">

Evet, Apache 2.0 lisansı altında, ticari kullanım dahil. Barındırılan [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) isteğe bağlı bir ücretli hizmettir ve ayrıca [kendi kendine barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [kendi kendine barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
