---
createdAt: 2026-05-04
updatedAt: 2026-12-22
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

Intlayer에서 복수형 콘텐츠는 `plural` 함수를 통해 구현됩니다. 이 함수는 CLDR 복수형 범주(`zero`, `one`, `two`, `few`, `many`, `other`)를 해당 콘텐츠에 매핑합니다. 플랫폼에 내장된 [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) API를 사용하여 활성 로케일과 카운트 값을 기반으로 올바른 범주가 자동으로 선택됩니다.

직접 정의한 숫자 범위를 기반으로 콘텐츠를 선택하는 [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)와 달리, `plural`은 선택을 CLDR 규칙에 위임합니다. 이로 인해 러시아어, 폴란드어, 아랍어 또는 웨일스어와 같이 복잡한 복수화 규칙이 있는 언어도 나머지 연산(modulo) 로직을 직접 작성하지 않고도 확장할 수 있습니다.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)

## `plural`과 `enu` 사용 시기

| 사용 사례                                              | 헬퍼     |
| ------------------------------------------------------ | -------- |
| 로케일에 맞는 문법적 복수형 (one apple / two apples)   | `plural` |
| 사용자 정의 숫자 범위 (`<5`, `>=10`) 또는 비 CLDR 범주 | `enu`    |

영어만 대상으로 하는 경우(`one` / `other`만 있음), 둘 다 작동합니다. `few` / `many` / `two` 구분이 있는 언어의 경우 `plural`을 권장합니다.

## 복수형 콘텐츠 설정

Intlayer 프로젝트에서 복수형 콘텐츠를 설정하려면 `plural` 헬퍼를 사용하는 콘텐츠 모듈을 생성하십시오. `other` 범주는 필수이며, 로케일에 더 구체적인 범주가 정의되지 않았을 때 폴백으로 사용됩니다.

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

React 컴포넌트 내에서 복수형 콘텐츠를 사용하려면 `useIntlayer` 훅을 통해 가져와 카운트와 함께 호출하십시오. 활성 로케일과 카운트가 결합되어 일치하는 CLDR 범주를 선택합니다.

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

Next.js Client Components에서 복수형 콘텐츠를 사용하려면 `useIntlayer` hook을 통해 이를 검색하고 count와 함께 호출하세요. 다음은 예시입니다:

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

Vue 컴포넌트에서 복수형 콘텐츠를 사용하려면 `useIntlayer` 훅을 통해 검색하고 count와 함께 호출하세요. 다음은 예시입니다:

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

Svelte 컴포넌트에서 복수형 콘텐츠를 사용하려면 `useIntlayer` 훅을 통해 검색하고 count를 사용하여 호출하세요. 스토어는 `$`로 접근합니다. 다음은 예제입니다:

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

Preact 컴포넌트에서 복수형 콘텐츠를 사용하려면 `useIntlayer` 훅을 통해 검색하고 count와 함께 호출합니다. 다음은 예제입니다:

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

반환된 함수를 두 가지 동등한 방식으로 호출할 수 있습니다.

SolidJS 컴포넌트에서 복수형 콘텐츠를 사용하려면 `useIntlayer` 훅을 통해 이를 검색하고 개수를 전달하여 호출합니다. 다음은 예시입니다:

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

Angular 컴포넌트에서 복수형 콘텐츠를 사용하려면 `useIntlayer` 훅을 통해 검색하고 개수와 함께 호출하세요. 다음은 예시입니다:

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

`vanilla-intlayer`에서 복수형 콘텐츠를 사용하려면 `useIntlayer` 훅을 통해 검색하고 count와 함께 호출하세요. 다음은 예시입니다:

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

다른 노드와 비교할 때, `plural`은 아직 자식 노드와 중첩될 수 없습니다.

예시:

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

## 추가 리소스

설정 및 사용에 대한 자세한 내용은 다음 리소스를 참조하십시오.

- [Enumeration 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/enumeration.md)
- [Insertion 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)
- [Intlayer CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)

이 리소스들은 다양한 환경과 프레임워크에서 Intlayer의 설정 및 사용에 대한 더 깊은 통찰력을 제공합니다.
