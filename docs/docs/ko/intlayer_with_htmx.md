---
createdAt: 2026-08-29
updatedAt: 2026-12-23
priority: 9
title: "htmx i18n - 앱을 번역하는 완벽한 가이드"
description: "htmx에서 Intlayer 사용: 번역된 HTML 조각을 서버에서 렌더링하고, 요청마다 로케일을 감지하며, SPA 없이 언어를 전환합니다."
keywords:
  - 국제화
  - 문서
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
    changes: "`contentDir`과 `compiler.output` 대신 콘텐츠 규칙 사용"
  - version: 9.4.1
    date: 2026-08-29
    changes: "Initial history"
author: aymericzip
---

# Intlayer를 사용하여 htmx 애플리케이션 번역

htmx는 자체 콘텐츠를 렌더링하지 않습니다. 모든 레이블은 서버가 생성하고, 모든 swap은 별도의 HTTP 요청입니다. 따라서 htmx 앱의 i18n은 서버의 일입니다. 요청마다 locale을 결정하고 그 locale로 각 fragment를 렌더링하세요.

Intlayer의 백엔드 통합은 요청마다 locale을 감지하고, 선언한 콘텐츠를 HTML을 만드는 handler에 전달합니다.

## 목차

<TOC/>

## htmx 앱에서 i18n의 세 가지 규칙

<AccordionGroup>
<Accordion header="Locale은 첫 번째 요청뿐만 아니라 모든 요청에서 결정되어야 합니다">

한 페이지에서 수십 번의 swap이 발생할 수 있으며, 각각은 페이지를 기억하지 못하는 새 요청입니다. 첫 렌더링에서 설정한 변수에 locale을 두면, 이후 fragment는 기본 언어로 돌아갑니다.

Intlayer middleware는 요청 자체에서 locale을 해결하므로, 10분에 서빙되는 fragment는 0분에 서빙되는 페이지와 동일한 언어로 응답합니다.

</Accordion>
<Accordion header="locale은 요청과 함께 이동해야 합니다">

브라우저는 htmx 요청을 포함한 모든 요청에 cookie(`INTLAYER_LOCALE`)를 보냅니다. `hx-headers` 속성으로 header(`x-intlayer-locale`)를 붙일 수도 있습니다. 둘 다 기본적으로 읽힙니다.

</Accordion>
<Accordion header="교환된 HTML은 여전히 HTML입니다">

fragment에 삽입되는 번역 값은 마크업입니다. `<`가 포함된 번역이 문서를 깨뜨리지 않도록 다른 동적 값처럼 이스케이프하세요.

</Accordion>
</AccordionGroup>

## 단계별 가이드

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-htmx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="데모 CodeSandbox - Intlayer를 사용하여 애플리케이션을 국제화하는 방법"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

GitHub의 [Application Template](https://github.com/aymericzip/intlayer-htmx-template)을 참조하세요.

<Steps>
<Step number={1} title="의존성 설치">

`intlayer`와 server에 대한 통합을 설치합니다.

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

> Express와 Fastify에서는 해당 cookie parser도 설치하세요. 없어도 Intlayer는 원시 `Cookie` header를 읽을 수 있지만, 7단계의 `reply.setCookie`에는 `@fastify/cookie`가 필요합니다. Hono와 Elysia는 cookie를 기본적으로 파싱합니다.

htmx 자체는 step 4에서 추가되는 단일 script tag입니다.

</Step>
<Step number={2} title="프로젝트 구성">

프로젝트 root에 `intlayer.config.ts`를 생성하세요:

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

> 전체 옵션 목록은 [구성 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)를 참조하세요.

- [구성 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)

</Step>
<Step number={3} title="콘텐츠 선언">

서버가 렌더링할 모든 레이블(fragment 내부에만 나타나는 레이블 포함)을 선언하세요:

```typescript fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    pageTitle: "Intlayer + htmx",

    localeLabel: t({
      ko: "언어",
      en: "Language",
      fr: "Langue",
      es: "Idioma",
      ar: "اللغة",
    }),

    cartSummary: insert(
      t({
        ko: "장바구니의 항목: {{count}}",
        en: "Items in your cart: {{count}}",
        fr: "Articles dans votre panier : {{count}}",
        es: "Artículos en tu carrito: {{count}}",
        ar: "المنتجات في سلتك: {{count}}",
      })
    ),

    addItem: t({
      ko: "항목 추가",
      en: "Add an item",
      fr: "Ajouter un article",
      es: "Añadir un artículo",
      ar: "أضف منتجًا",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> 콘텐츠 선언은 애플리케이션 어디에나 둘 수 있습니다: 모든 `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` 파일을 읽습니다. [콘텐츠 선언 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)를 참고하세요.

- [content declaration 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)

</Step>
<Step number={4} title="Intlayer middleware 등록">

미들웨어는 각 요청의 locale을 해석하고 핸들러에 노출합니다.

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import cookieParser from "cookie-parser";
import express from "express";
import { intlayer } from "express-intlayer";

const app = express();

// `express-intlayer`가 `req.cookies`를 읽도록 cookie parser를 먼저 실행하세요.
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));
app.use(intlayer());
```

해석된 locale은 `res.locals.locale`에 있습니다.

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

해석된 locale은 `req.intlayer.locale`에 있습니다.

  </Tab>
  <Tab label="Hono" value="hono">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { Hono } from "hono";
import { intlayer } from "hono-intlayer";
import type { Locale } from "intlayer";

const app = new Hono<{ Variables: { locale: Locale } }>();

app.use("*", intlayer());
```

해석된 locale은 `c.get("locale")`입니다.

  </Tab>
  <Tab label="Elysia" value="elysia">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { Elysia } from "elysia";
import { intlayer } from "elysia-intlayer";

const app = new Elysia().use(intlayer());
```

해석된 locale은 라우트 context의 `intlayer!.locale`입니다.

  </Tab>
</Tabs>

기본적으로 locale은 `INTLAYER_LOCALE` 쿠키에서 가져오고, 그 다음 `x-intlayer-locale` 헤더, 그 다음 `Accept-Language` negotiation에서 가져옵니다.

</Step>
<Step number={5} title="요청 locale으로 fragments 렌더링">

fragment renderer를 locale의 순수 함수로 작성하고, middleware가 결정한 locale을 전달하세요. 그러면 어떤 서버에서든 각 fragment가 해당 요청에 묶입니다.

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

/** 번역된 값을 이스케이프하여 마크업을 벗어날 수 없도록 합니다. */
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

라우트에서 서빙하기:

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

같은 fragment는 이제 `fr` 쿠키를 가진 방문자를 위해 프랑스어로, `ar` 쿠키를 가진 방문자를 위해 아랍어로 응답하며, 호출하는 markup에는 변화가 없습니다.

</Step>
<Step number={6} title="첫 페이지 제공">

언어 전환기(7단계)를 위해 `<body>`를 따로 렌더링한 다음, htmx를 로드하는 문서로 감쌉니다:

```typescript fileName="src/views.ts" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir, getIntlayer, type Locale } from "intlayer";

export const renderBody = (locale: Locale, itemCount: number): string => {
  // locale에 해당하는 컨텐츠를 가져옵니다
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

`getHTMLTextDir`은 locale에 대해 `ltr`, `rtl` 또는 `auto`를 반환하며, 이것이 아랍어와 히브리어가 올바르게 배치되도록 하는 것입니다.

</Step>
<Step number={7} title="언어 전환">

서버는 middleware가 읽는 cookie에 선택을 저장한 뒤, 새 locale로 페이지를 반환합니다.

`<select>` 태그를 사용하여 전체 `<body>`를 교체하도록 자신을 게시하는 스위처를 렌더링하면, 프래그먼트 주변의 정적 레이블도 변경됩니다:

```typescript fileName="src/views.ts" codeFormat={["typescript", "esm"]}
import { getIntlayer, getLocaleName, type Locale, locales } from "intlayer";

const renderLocaleSwitcher = (locale: Locale): string => {
  // 현재 로케일에 대한 콘텐츠 가져오기
  const content = getIntlayer("app", locale);

  // 모든 사용 가능한 로케일에 대해 옵션 생성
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

> `getLocaleName(availableLocale, locale)`는 현재 표시되는 언어로 각 언어를 작성합니다. 각 언어를 자신의 언어로 대신 작성하려면 두 번째 인수를 전달하지 마세요.

값을 검증하고, 쿠키를 설정하고, 새로운 본문을 반환하여 POST를 처리하세요:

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
  // 요청된 로케일을 문자열로 변환
  const requestedLocale = String(body["locale"]);

  // 선언된 로케일인지 확인
  if (!isDeclaredLocale(requestedLocale)) {
    return c.text("Unknown locale", 400);
  }

  // 쿠키에 로케일 설정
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

  if (!isDeclaredLocale(requestedLocale)) {
    return status(400, "Unknown locale");
  }

  cookie["INTLAYER_LOCALE"]!.set({
    value: requestedLocale,
    sameSite: "lax",
    path: "/",
  });

  return new Response(renderBody(requestedLocale, 0), {
    headers: { "content-type": "text/html" },
  });
});
```

  </Tab>
</Tabs>

> `isDeclaredLocale`는 임의의 문자열을 구성된 로케일 중 하나로 좁혀주므로, 예기치 않은 값이 렌더러에 도달하지 않습니다.

</Step>
<Step number={8} title="swap 후 lang과 dir을 동기화 유지" isOptional={true}>

htmx는 `<body>` 안의 내용을 교체하며, `<body>`나 `<html>`의 속성은 바꾸지 않습니다. `lang`과 `dir`을 `<main>`에 지정하고, head의 스크립트에서 swap 후마다 root 요소에 복사하세요:

```html fileName="src/views.ts"
<script>
  document.addEventListener("htmx:afterSwap", () => {
    const { lang, dir } = document.querySelector("main");
    Object.assign(document.documentElement, { lang, dir });
  });
</script>
```

이렇게 하지 않으면 아랍어로 전환해도 페이지는 왼쪽에서 오른쪽 레이아웃을 유지하고, 보조 기술과 크롤러는 계속 이전 언어로 인식합니다.

</Step>
<Step number={9} title="쿠키 대신 헤더로 locale 전송" isOptional={true}>

cookie가 적합하지 않다면, 조상 요소의 `hx-headers`를 사용하여 모든 htmx 요청에 locale을 첨부하세요. 자식 요소들이 이를 상속합니다:

```html
<body hx-headers='{"x-intlayer-locale": "fr"}'>
  ...
</body>
```

middleware는 기본적으로 `x-intlayer-locale`을 읽습니다. 설정에서 두 캐리어(carrier)의 이름을 변경할 수 있습니다:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 기타 설정 옵션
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

### TypeScript 구성

자동 생성된 타입을 포함하면, 선언되지 않은 key는 런타임의 빈 문자열이 아니라 컴파일 오류가 됩니다.

![home.content.ts의 TypeScript 오류: en 번역이 없음](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

```json5 fileName="tsconfig.json"
{
  // ... 기존 TypeScript 설정
  "include": [
    // ... 기존 TypeScript 설정
    ".intlayer/**/*.ts", // 자동 생성된 타입 포함
  ],
}
```

### Git 구성

Intlayer가 생성하는 파일은 무시하세요:

```plaintext fileName=".gitignore"
# Intlayer에서 생성된 파일 무시
.intlayer
```

### VS Code 확장

공식 **Intlayer VS Code Extension**을 설치하세요:

- [VS Code Marketplace에서 설치](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

이 확장은 다음을 제공합니다:

- **번역 키에 대한 자동 완성**.
- **누락된 번역에 대한 실시간 오류 감지**.
- **번역된 콘텐츠의 인라인 미리보기**.
- **번역을 쉽게 생성하고 업데이트하기 위한 빠른 작업**.

![Home.tsx의 useIntlayer에서 F12를 누르면 콘텐츠 파일 home.content.ts가 열림](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

[Intlayer VS Code Extension 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)를 참고하세요.

- [Intlayer VS Code Extension 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

### 더 나아가기

[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)로 콘텐츠를 외부화하면 번역가가 배포 없이 문구를 바꿀 수 있습니다.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

![비주얼 에디터: 앱에서 선택한 텍스트와 사이드 패널에 표시된 영어, 프랑스어, 스페인어 값](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

## 자주 묻는 질문

<FAQ>

<Question title="내 스왑된 프래그먼트가 잘못된 언어로 돌아오는 이유는 무엇인가요?">

fragment 요청에 locale이 없었기 때문입니다. 모든 htmx 요청은 `INTLAYER_LOCALE` cookie나 `hx-headers`로 설정한 `x-intlayer-locale` header에 locale을 담아야 합니다. 둘 다 없으면 locale은 `Accept-Language`에서 가져옵니다.

</Question>
<Question title="로케일을 `getIntlayer`에 전달해야 할까요, 아니면 요청 컨텍스트에 의존해야 할까요?">

전달하세요. 통합은 결정된 locale(`res.locals.locale`, `req.intlayer.locale`, `c.get("locale")`, `intlayer!.locale`)을 노출하며, 이를 `getIntlayer`에 전달하면 각 renderer가 locale의 순수 함수로 유지됩니다. 테스트하기 쉽고 다른 서버로 옮길 수 있습니다.

</Question>
<Question title="htmx와 함께 클라이언트 측 i18n 라이브러리가 필요한가요?">

아니요. 방문자가 보는 모든 것은 서버가 생성하므로 클라이언트에 카탈로그를 보내지 않으며, i18n이 늘리는 페이지 용량은 거의 0입니다.

</Question>
<Question title="SEO를 위해 URL도 localize하려면 어떻게 해야 하나요?">

locale 접두사(`/fr/cart`) 아래에서 페이지를 제공하세요. 전체 페이지 렌더링에서는 cookie 대신 route handler의 경로에서 locale을 읽습니다. fragment는 계속 cookie나 header를 사용할 수 있습니다. 라우팅 옵션은 [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)과 [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_url_rewrites.md)를 참고하세요.

- [설정](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)
- [사용자 정의 URL 재작성](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/custom_url_rewrites.md)

</Question>
<Question title="오른쪽에서 왼쪽으로 읽는 언어를 어떻게 처리합니까?">

`getHTMLTextDir(locale)`은 `ltr`, `rtl` 또는 `auto`를 반환합니다. 초기 렌더링 시 문서에 설정하고, 8단계에서 보여주듯이 교체 후 다시 적용하세요. CSS 논리적 속성(`margin-left` 대신 `margin-inline-start`)을 사용하여 레이아웃이 따라가도록 하세요.

</Question>
<Question title="번역된 값을 escape해야 하나요?">

네, 템플릿 문자열에 보간하는 모든 것에 대해, 다른 동적 값과 정확히 동일하게 escape해야 합니다. Intlayer Studio 또는 번역가로부터 오는 콘텐츠는 제어하는 마크업이 아닙니다. 5단계에서 최소한의 escaper를 보여줍니다.

</Question>
<Question title="동일한 콘텐츠를 API 응답에도 사용할 수 있나요?">

네. 어떤 handler든 `t()`와 `getIntlayer()`를 호출할 수 있으므로, toast의 오류 메시지와 fragment의 레이블이 같은 선언 콘텐츠에서 나옵니다. [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_express.md), [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_fastify.md), [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_hono.md), [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_elysia.md) 가이드를 참고하세요.

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_express.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_hono.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_elysia.md)

</Question>
<Question title="콘텐츠를 key별로 이동해야 하나요?">

아니요. `npx intlayer extract`는 소스 파일에서 사용자에게 보이는 문자열을 추출해 각 파일 옆의 `.content` 파일에 넣으므로, 문자열을 하나씩 복사하는 대신 diff를 검토하면 됩니다. [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)을 참고하세요.

- [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

</Question>
<Question title="기존 JSON 번역 파일을 유지할 수 있나요?">

네. [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)은 `/messages/{locale}/{namespace}.json` 파일을 소스로 유지하고 양방향으로 Intlayer 사전을 생성합니다. [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)은 gettext 카탈로그에 대해 동일한 작업을 수행하며, [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)를 통해 로케일을 한 파일에 그룹화하는 대신 언어별로 콘텐츠를 분할할 수 있습니다.

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)

</Question>
<Question title="AI로 앱을 자동으로 번역하려면 어떻게 해야 하나요?">

`npx intlayer fill`을 실행하면 선택한 LLM을 사용하여 자신의 provider와 API 키로 누락된 번역을 채웁니다. `--git-diff`를 추가하면 branch에서 변경된 내용만 번역합니다. [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)와 [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)을 참조하세요.

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)
- [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)

</Question>
<Question title="Intlayer는 성별, 조건 및 보간된 값을 지원하나요?">

예: [성별 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md), 조건, [열거형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md), 보간 값을 위한 [삽입](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md), 그리고 숫자, 날짜 및 통화를 위한 [포매터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md).

- [성별 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md)
- [열거형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)
- [삽입](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)
- [포매터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md)

</Question>
<Question title="어떤 에디터와 AI 에이전트 도구가 사용 가능한가요?">

5가지 옵션이 모두 선택사항입니다:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)**: 키에서 이를 선언하는 콘텐츠 파일로 이동, 파일에서 콘텐츠 추출, 명령 팔레트에서 build, fill, test, push 및 pull 실행.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**: LSP를 지원하는 모든 편집기에서 동일한 인식, 정의로 이동, 번역된 값의 hover 미리보기, 키의 자동완성, 및 키가 어디에도 선언되지 않았을 때의 경고.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**: Intlayer 문서 및 CLI를 Cursor, VS Code, Claude Desktop, Claude Code 및 ChatGPT에 노출.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**: `intlayer-config`, `intlayer-cli` 및 `intlayer-content`와 같은 집중된 기술입니다.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)**: `no-raw-text`는 하드코딩된 문자열을 표시합니다.

</Question>
<Question title="Intlayer는 무료이고 오픈 소스입니까?">

네, Apache 2.0 라이선스 하에서 상용 사용이 포함됩니다. 호스팅된 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)는 선택적 유료 서비스이며 [자체 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)할 수도 있습니다.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [자체 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

</Question>

</FAQ>
