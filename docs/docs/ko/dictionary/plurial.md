---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "복수형 콘텐츠: CLDR 복수 규칙"
description: "Intlayer에서 CLDR 범주(zero, one, two, few, many, other)로 로케일별 복수형을 선언하고 숫자로 해석합니다."
keywords:
  - 복수형
  - 복수화
  - CLDR
  - 국제화
  - 문서
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 예제에서 `nodeType`을 대체하는 `$plural` 키 사용"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# 복수형 콘텐츠 / Intlayer의 복수형

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 복수형 작동 방식

`plural` 함수는 CLDR 범주 (`zero`, `one`, `two`, `few`, `many`, `other`)를 콘텐츠에 매핑합니다. Intlayer는 [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules)를 사용해 현재 로케일과 개수로 범주를 선택합니다.

직접 정의한 숫자 범위를 기반으로 콘텐츠를 선택하는 [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)와 달리, `plural`은 선택을 CLDR 규칙에 위임합니다. 이로 인해 러시아어, 폴란드어, 아랍어 또는 웨일스어와 같이 복잡한 복수화 규칙이 있는 언어도 나머지 연산(modulo) 로직을 직접 작성하지 않고도 확장할 수 있습니다.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)

## `plural`과 `enu` 사용 시기

| 사용 사례                                              | 헬퍼     |
| ------------------------------------------------------ | -------- |
| 로케일에 맞는 문법적 복수형 (one apple / two apples)   | `plural` |
| 사용자 정의 숫자 범위 (`<5`, `>=10`) 또는 비 CLDR 범주 | `enu`    |

영어만 대상으로 하는 경우(`one` / `other`만 있음), 둘 다 작동합니다. `few` / `many` / `two` 구분이 있는 언어의 경우 `plural`을 권장합니다.

## 복수형 콘텐츠 설정

`plural`로 범주를 선언합니다. `other`는 필수이며, 생략한 범주의 폴백으로 사용됩니다.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      ko: plural({
        other: "{{count}}개의 채용 공고",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "ko": {
          "$plural": {
            "other": "{{count}}개의 채용 공고"
          }
        }
      }
    }
  }
}
```

> `.content.json` 및 `.content.yaml` 파일에서는 TypeScript의 `plural()`처럼 `$plural` 키로 복수형 노드를 선언합니다. [JSON 및 YAML의 콘텐츠 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#json-및-yaml의-콘텐츠-노드)를 참조하세요.

> 지원되는 범주는 `zero`, `one`, `two`, `few`, `many`, `other`입니다. 타겟 언어가 사용하는 범주만 선언하면 되며, 특정 범주가 일치하지 않으면 Intlayer는 `other`로 폴백합니다.
>
> `{{count}}` 플레이스홀더는 런타임에 전달하는 카운트로 자동으로 대체됩니다. 다른 플레이스홀더를 포함할 수도 있습니다(아래 [사용자 정의 플레이스홀더](#custom-placeholders) 참조).

## React Intlayer와 함께 복수형 콘텐츠 사용하기

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer`가 반환한 노드를 개수와 함께 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* 영어 기준:                                  */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

`useIntlayer`가 반환한 노드를 개수와 함께 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer`가 반환한 노드를 개수와 함께 호출합니다.

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

스토어는 `$`로 접근합니다. `useIntlayer`가 반환한 노드를 개수와 함께 호출합니다.

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer`가 반환한 노드를 개수와 함께 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer`가 반환한 노드를 개수와 함께 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer`가 반환한 노드를 개수와 함께 호출합니다.

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`useIntlayer`가 반환한 노드를 개수와 함께 호출합니다.

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

반환된 함수를 두 가지 동등한 방식으로 호출할 수 있습니다.

```tsx
totalOpenings(21); // 약식: 카운트만 전달
totalOpenings({ count: 21 }); // 명시적 형태
```

  </Tab>
</Tabs>

## 사용자 정의 플레이스홀더

복수형 문자열에는 `{{count}}` 이외의 플레이스홀더를 포함할 수 있습니다. `count`와 함께 객체 형태로 전달하십시오.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      other: "{{name}}님, {{count}}개의 새 메시지가 있습니다",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice님, 1개의 새 메시지가 있습니다"

summary({ count: 7, name: "Alice" });
// → "Alice님, 7개의 새 메시지가 있습니다"
```

## CLDR 범주 요약

언어마다 사용하는 CLDR 범주의 하위 집합이 다릅니다. 몇 가지 일반적인 사례는 다음과 같습니다.

| 언어                     | 사용되는 범주                                |
| ------------------------ | -------------------------------------------- |
| 영어 (`en`)              | `one`, `other`                               |
| 프랑스어 (`fr`)          | `one`, `many`, `other`                       |
| 러시아어 (`ru`)          | `one`, `few`, `many`, `other`                |
| 폴란드어 (`pl`)          | `one`, `few`, `many`, `other`                |
| 아랍어 (`ar`)            | `zero`, `one`, `two`, `few`, `many`, `other` |
| 한국어 / 일본어 / 중국어 | `other` 만 사용                              |

이를 모두 외울 필요는 없습니다. 번역이 있는 범주를 선언하면 Intlayer가 필요할 때 `other`로 폴백합니다.

## 한계

`plural`은 아직 다른 노드를 감쌀 수 없습니다. `t()`는 `plural()` 안이 아니라 바깥에 두세요.

유효:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

무효:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## 자주 묻는 질문

<FAQ>

<Question title="`plural()`에서 개수가 0일 때 'No items' 메시지를 표시하려면 어떻게 하나요?">

정확한 개수 키 `'=0'`을 추가하세요. Intlayer는 CLDR category보다 정확한 개수를 먼저 검사하므로 모든 언어에서 동작합니다:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

`zero` category는 다릅니다. 아랍어처럼 CLDR 규칙이 이를 정의하는 언어에만 적용됩니다. 영어에서 0은 `other`에 속합니다.

</Question>

<Question title="Intlayer의 `plural()`은 1st, 2nd, 3rd 같은 서수를 처리하나요?">

아니요. `plural()`은 "몇 개"에 답하는 기수 규칙을 사용합니다. 서수는 JavaScript의 `new Intl.PluralRules(locale, { type: "ordinal" })`로 category를 구해 `one`, `two`, `few`, `other` case가 있는 [`select()` 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/select.md)에 전달하세요. 영어에서는 11th, 12th, 13th도 올바르게 처리됩니다.

</Question>

<Question title="모든 언어에 모든 CLDR 복수형 category를 선언해야 하나요?">

아니요. `plural()` 타입에서 필수인 것은 `other`뿐입니다. 각 locale의 문법이 사용하는 category를 추가하세요. 예를 들어 영어는 `one`과 `other`, 폴란드어는 `one`, `few`, `many`, `other`입니다. 누락된 category는 `other`로 fallback하므로, 형태가 여러 개인 언어에서는 fallback 텍스트가 문법적으로 틀릴 수 있으니 확인하세요.

</Question>

</FAQ>

## 추가 리소스

- [Enumeration 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)
- [Insertion 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)
- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)
