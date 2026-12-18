---
createdAt: 2026-12-16
updatedAt: 2026-12-17
priority: 8
title: "Feature flags: CMS에서 rebuild 없이 전환하는 타입이 있는 flag"
description: "intlayer.config.ts에서 boolean과 타입이 있는 string feature flags를 선언하고, React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit 또는 vanilla JS에서 useFlag로 읽고, Intlayer CMS에서 rebuild 없이 전환하세요."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - Live Sync
  - CMS
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-17
    changes: "Next.js, Vue, Svelte, Solid, Preact, Angular, Lit, vanilla JS용 useFlag 추가. 값은 JS 모듈에 기록되며, flags.json에는 설정한 값만 저장됨"
  - version: 10.0.0
    date: 2026-12-16
    changes: "초기 기록"
author: aymericzip
---

# Intlayer Feature Flags

Feature flags를 사용하면 코드를 변경하지 않고 기능을 켜고 끄거나 variant를 선택할 수 있습니다. 각 flag를 `intlayer.config.ts`에 선언하고, `useFlag`로 읽고, [Intlayer CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_CMS.md)에서 전환합니다. 실행 중인 앱은 [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)를 통해 몇 초 안에 새 값을 받습니다.

> Feature flags는 프리뷰 단계입니다. API가 아직 변경될 수 있습니다.

## 목차

<TOC />

## Intlayer feature flags를 사용하는 이유

<AccordionGroup>
<Accordion header="설정에서 타입이 정해짐">

boolean flag는 `boolean`을 반환합니다. string flag는 선언한 값들의 union을 반환하므로 `useFlag("pricing-layout")`의 타입은 `"grid" | "list"`입니다. 키나 값의 오타는 컴파일 시점에 오류가 됩니다.

</Accordion>
<Accordion header="rebuild 없이 전환">

CMS에서 값을 바꾸면 `intlayer live`로 실행 중인 모든 앱이 몇 초 안에 이를 적용합니다. 기능을 점진적으로 공개하거나, 프로덕션에서 문제가 있는 기능을 끄는 데 사용하세요.

</Accordion>
<Accordion header="CMS 없이도 동작">

값은 프로젝트의 JSON 파일에 있습니다. 액세스 키가 없다면 그 파일을 편집하면 앱이 읽어 들입니다. CMS는 원격 편집과 라이브 업데이트만 추가합니다.

</Accordion>
</AccordionGroup>

## 설정

<Steps>
<Step number={1} title="flag 선언하기">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

개발 서버를 다시 시작하거나 `npx intlayer build`를 실행하세요. Intlayer는 flag 타입을 생성하고, 값을 로컬에서 덮어쓸 수 있는 빈 `.intlayer/flag/flags.json`을 만듭니다.

</Step>
<Step number={2} title="flag 읽기">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

`useFlag`는 인젝션 컨텍스트(필드 초기화자 또는 생성자)에서 호출하세요.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

island에서는 해당 프레임워크의 `useFlag`를 사용하세요.

  </Tab>
</Tabs>

`useFlag`를 사용하는 컴포넌트는 값이 바뀌면 다시 렌더링됩니다.

</Step>
<Step number={3} title="flag를 CMS에 push하기">

[Intlayer CMS](https://app.intlayer.org/projects#access-keys)에서 액세스 키를 만들고(새 키는 기본적으로 flag를 읽고 쓸 수 있습니다), `.env`에 추가한 다음 설정을 push하세요.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

flag는 CMS의 **Feature flags** 페이지에 기본값과 함께 나타납니다. CMS의 환경마다 고유한 값이 있습니다.

</Step>
<Step number={4} title="변경 사항을 실시간으로 적용하기">

Live Sync를 활성화한 다음, 앱을 `intlayer live`와 함께 시작하세요.

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  editor: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    liveSync: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

CMS에서 flag를 전환하세요. 페이지가 새로고침 없이 업데이트됩니다.

`intlayer live 3000:4143`은 앱을 포트 `3000`에서, live 라우트를 `/_intlayer` 아래에서 제공합니다. Next.js와 다른 서버에 대해서는 [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)를 참고하세요.

</Step>
</Steps>

## flag 선언하기

`flags`의 각 키가 하나의 flag입니다. 키에는 문자, 숫자, `.`, `_`, `-`를 사용할 수 있으며 최대 100자입니다.

| 필드          | 타입                    | 설명                                                                                   |
| ------------- | ----------------------- | -------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | 필수.                                                                                  |
| `values`      | `string[]`              | `string` flag에 필수: 가질 수 있는 값으로, 하나 이상이며 중복이 없어야 합니다.         |
| `default`     | `boolean \| string`     | 누군가 변경하기 전까지 사용되는 값. 기본값은 `false` 또는 `values`의 첫 번째 값입니다. |
| `description` | `string`                | CMS에 표시됩니다.                                                                      |

string flag는 선언한 값만 받습니다. 자유 텍스트는 지원되지 않으므로, 코드가 처리하는 모든 값을 미리 알 수 있습니다.

## flag 읽기

컴포넌트 밖(server components, loader, middleware, API 라우트, Astro 페이지, Node 스크립트)에서는 `getFlag`로 현재 값을 읽으세요.

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

각 프레임워크 패키지는 `getFlag`, `getFlags`, `subscribeFlags`를 다시 export합니다. `subscribeFlags`는 변경될 때마다 콜백을 호출합니다.

## 값이 오는 곳

Intlayer는 다음 순서로 처음 유효한 값을 선택합니다.

1. `intlayer live`가 액세스 키로 실행되는 동안의 환경 CMS 값. 메모리에 유지됩니다.
2. `.intlayer/flag/flags.json`. 직접 편집할 수 있습니다.
3. 선언의 `default`.

`flags.json`에는 설정한 값만 들어 있습니다. Intlayer는 여기에 값을 쓰지 않으므로, `intlayer.config.ts`에서 바꾼 `default`는 파일에 설정되지 않은 모든 flag에 적용됩니다. 기본값으로 돌아가려면 파일에서 키를 제거하세요.

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

`intlayer build`는 파일과 기본값만 읽습니다. 선언과 맞지 않는 값(JSON의 오타, 삭제된 string 값)은 터미널에 경고를 표시하고 무시되며, 기본값이 적용됩니다. 파일 자체는 작성한 그대로 유지됩니다.

팀이 같은 로컬 값을 공유해야 한다면 `flags.json`을 commit하고, 각 개발자가 자기 값을 유지하게 하려면 무시하세요. `npx intlayer build --clean`은 이 파일을 유지합니다.

## 프로덕션에서

build 시점에 Intlayer는 값을 `.intlayer/main/flags.mjs`에 기록합니다. 앱과 함께 번들되는 단순한 JavaScript 모듈입니다. `flags.json`은 import되지 않으며, 배포된 앱에는 `.intlayer` 폴더가 필요하지 않습니다.

> 앱이 build될 때까지 `.intlayer`를 그대로 두세요. bundler가 이를 통해 flag를 해석합니다. `intlayer build`와 앱의 build 사이에 삭제하거나 build 컨텍스트(`.dockerignore`, CI 캐시)에서 제외하지 마세요.

번들된 앱은 build 시점의 값을 유지합니다. rebuild 없이 flag를 전환하려면 Live Sync를 활성화하고 `intlayer live`로 실행하세요([4단계](#설정)).

- **브라우저**는 `intlayer live`를 수신하고 열려 있는 페이지를 업데이트합니다.
- **서버**(서버 렌더링, API 라우트)는 백그라운드에서 값을 새로 고칩니다. 최대 초당 한 번입니다.
- **단순한 Node 서버**(bundler 없음)는 `.intlayer/main`에 생성된 값을 읽습니다. 이 폴더를 함께 배포하세요.

프록시 모드(`intlayer live 3000:4143`)에서는 앱과 Live Sync가 포트 하나를 공유합니다. 서브도메인이나 추가 라우트가 필요하지 않습니다. [Live Sync 배포하기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md#live-sync-배포하기)를 참고하세요.

## CMS에서 flag 전환하기

CMS의 **Feature flags** 페이지에는 선택한 환경의 flag가 나열됩니다. 환경은 상단 바에서 바꿉니다.

- 스위치는 boolean flag를, 목록은 string flag를 바꿉니다.
- 프로덕션에서의 변경은 먼저 확인을 요청합니다.
- **기본값으로 재설정**은 값이 기본값과 다를 때 나타납니다.
- `intlayer.config.ts`에서 제거된 flag는 **더 이상 선언되지 않음**으로 이동합니다. 앱은 이를 무시합니다. 어떤 브랜치에서도 더 이상 사용하지 않을 때 삭제하세요.

프로젝트 관리자와 멤버는 flag를 전환할 수 있습니다. 리뷰어는 볼 수만 있습니다.

## FAQ

<FAQ>

<Question title="Intlayer CMS가 필요한가요?">

아니요. 액세스 키가 없다면 `.intlayer/flag/flags.json`을 편집하면 앱이 읽습니다. Live Sync가 활성화되어 있고 `npx intlayer live`가 실행 중이라면, 파일을 편집할 때 열려 있는 페이지도 업데이트됩니다.

</Question>
<Question title="특정 사용자, 로케일 또는 방문자 비율을 대상으로 지정할 수 있나요?">

아직은 아닙니다. flag는 환경마다 값이 하나입니다. 타겟팅 규칙과 점진적 롤아웃은 계획 중입니다.

</Question>
<Question title="flag 변경이 이미 배포된 앱에도 적용되나요?">

네. 앱이 `intlayer live`로 실행되고 Live Sync가 활성화되어 있다면, 열려 있는 페이지와 서버 렌더링 모두 변경을 따라갑니다. 그렇지 않은 앱은 다음 build 전까지 build 시점의 값을 유지합니다. [프로덕션에서](#프로덕션에서)를 참고하세요.

</Question>
<Question title="flag 때문에 번들이 무거워지나요?">

거의 아닙니다. 값은 생성된 모듈에 기록된 작은 객체입니다. 라이브 연결은 컴포넌트가 flag를 읽고 Live Sync가 활성화되었을 때만 열립니다.

</Question>
<Question title="서버 사이드 렌더링에서는 어떻게 되나요?">

컴포넌트는 hydration 불일치 없이 렌더링됩니다. Next.js에서는 서버가 라이브 값을 렌더링해 HTML과 함께 보냅니다. 다른 프레임워크에서는 컴포넌트가 서버와 hydration 중에는 build 시점의 값을 렌더링한 다음 라이브 값을 표시합니다. 컴포넌트 밖의 `getFlag`는 항상 라이브 값을 반환합니다.

</Question>

</FAQ>
