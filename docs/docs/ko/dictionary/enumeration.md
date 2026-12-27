---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "열거형: 수량에 따른 메시지"
description: "Intlayer 열거형으로 숫자나 범위에 따라 다른 콘텐츠를 표시합니다. enu() 노드와 '<-1', '>5' 같은 조건을 사용합니다."
keywords:
  - 열거형
  - 국제화
  - 문서
  - Intlayer
  - Next.js
  - 자바스크립트
  - 리액트
slugs:
  - doc
  - concept
  - content
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 예제에서 `nodeType`을 대체하는 `$enu` 키 사용"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# 열거형 / 복수형 처리

<iframe title="i18n의 모든 것: 웹 국제화 완벽 가이드" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 열거형 작동 방식

`enu` 함수는 키(숫자, 범위 또는 사용자 정의 식별자)를 콘텐츠에 매핑합니다. Intlayer는 전달한 값에 따라 항목을 선택합니다.

## 열거형 설정하기

콘텐츠 파일에 케이스를 선언합니다. 여기서는 자동차 수를 예로 듭니다.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "마이너스 1대 미만의 자동차",
      "-1": "마이너스 1대의 자동차",
      "0": "자동차 없음",
      "1": "자동차 1대",
      ">19": "많은 자동차",
      ">5": "몇 대의 자동차",
      "fallback": "대체 값", // 선택 사항
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "마이너스 1대 미만의 자동차",
        "-1": "마이너스 한 대",
        "0": "자동차 없음",
        "1": "자동차 한 대",
        ">19": "많은 자동차",
        ">5": "몇 대의 자동차",
        "fallback": "대체 값" // 선택 사항
      }
    }
  }
}
```

> `.content.json` 및 `.content.yaml` 파일에서는 TypeScript의 `enu()`처럼 `$enu` 키로 열거형을 선언합니다. [JSON 및 YAML의 콘텐츠 노드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md#json-및-yaml의-콘텐츠-노드)를 참조하세요.

> Intlayer 열거형에서 선언 순서는 매우 중요합니다. 첫 번째로 유효한 선언이 선택됩니다. 여러 조건이 적용될 경우, 예상치 못한 동작을 방지하기 위해 올바른 순서로 정렬되어야 합니다.

> 대체 값(fallback)이 선언되지 않은 경우, 일치하는 키가 없으면 함수는 `undefined`를 반환합니다.

## React Intlayer에서 열거형 사용하기

<Tabs group="framework">
  <Tab label="React" value="react">

`useIntlayer`가 반환한 노드를 숫자와 함께 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // Output: No cars
        }
      </p>
      <p>
        {
          numberOfCar(6) // Output: Some cars
        }
      </p>
      <p>
        {
          numberOfCar(20) // Output: Many cars
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // Output: Fallback value
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

`useIntlayer`가 반환한 노드를 숫자와 함께 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

`useIntlayer`가 반환한 노드를 숫자와 함께 호출합니다.

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

스토어는 `$`로 접근합니다. `useIntlayer`가 반환한 노드를 숫자와 함께 호출합니다.

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

`useIntlayer`가 반환한 노드를 숫자와 함께 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

`useIntlayer`가 반환한 노드를 숫자와 함께 호출합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

`useIntlayer`가 반환한 노드를 숫자와 함께 호출합니다.

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

`useIntlayer`가 반환한 노드를 숫자와 함께 호출합니다.

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// Initial render
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## 서수를 위한 열거와 Insert 결합

흔한 사용 사례는 서수(1st, 2nd, 3rd 등)를 표시하는 것입니다. `enu`와 `insert`를 결합해 동적인 서수 콘텐츠를 만들 수 있습니다.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": { "$insert": "{{count}}st place" },
        "2": { "$insert": "{{count}}nd place" },
        "3": { "$insert": "{{count}}rd place" },
        "fallback": { "$insert": "{{count}}th place" }
      }
    }
  }
}
```

### 서수 열거 사용하기

<Tabs group="framework">
  <Tab label="React" value="react">

마지막 자릿수로 열거를 호출해 접미사를 얻은 다음, 전체 숫자를 삽입 값으로 전달합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // Get the last digit to determine the correct suffix
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // e.g., "5th place" for count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

마지막 자릿수로 열거를 호출해 접미사를 얻은 다음, 전체 숫자를 삽입 값으로 전달합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

마지막 자릿수로 열거를 호출해 접미사를 얻은 다음, 전체 숫자를 삽입 값으로 전달합니다.

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

마지막 자릿수로 열거를 호출해 접미사를 얻은 다음, 전체 숫자를 삽입 값으로 전달합니다.

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

마지막 자릿수로 열거를 호출해 접미사를 얻은 다음, 전체 숫자를 삽입 값으로 전달합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

마지막 자릿수로 열거를 호출해 접미사를 얻은 다음, 전체 숫자를 삽입 값으로 전달합니다.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

마지막 자릿수로 열거를 호출해 접미사를 얻은 다음, 전체 숫자를 삽입 값으로 전달합니다.

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

마지막 자릿수로 열거를 호출해 접미사를 얻은 다음, 전체 숫자를 삽입 값으로 전달합니다.

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer에서 `enu()`와 `plural()`의 차이점은 무엇인가요?">

`enu()`는 `0`이나 `>5`처럼 직접 작성한 숫자와 범위로 콘텐츠를 선택하며, 모든 locale에 같은 규칙을 적용합니다. `plural()`은 현재 locale에 따라 CLDR category(`one`, `few`, `many` 등)를 선택합니다. 문법적 형태에는 `plural()`을, 비즈니스 임계값에는 `enu()`를 사용하세요. [복수형 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)를 참조하세요.

</Question>

<Question title="Intlayer enumeration이 잘못된 항목을 반환하는 이유는 무엇인가요?">

항목은 객체 키 순서대로 검사되며 첫 번째 일치 항목이 선택됩니다. `>5`보다 `>19`를 먼저 두는 것처럼, 좁은 범위를 넓은 범위 앞에 배치하세요. 또한 JavaScript는 작성한 순서와 관계없이 `"0"`이나 `"2"` 같은 음이 아닌 정수 키를 다른 모든 키보다 앞에 둡니다. 따라서 `{ "<4": ..., "2": ... }`에서 값 2는 `"2"`에 일치합니다.

</Question>

<Question title="enumeration 메시지 안에 숫자를 표시하려면 어떻게 하나요?">

각 case에 `insert()`로 감싼 `{{count}}` placeholder를 작성하고, 객체를 전달해 노드를 호출하세요:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

`count` 값은 case를 선택하는 동시에 placeholder를 채웁니다.

</Question>

<Question title="enumeration을 여러 언어로 번역하려면 어떻게 하나요?">

`t()` 안에 언어별 `enu()`를 하나씩 감싸면, locale마다 고유한 범위와 표현을 정의할 수 있습니다:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

컴포넌트는 계속 `numberOfCar(count)`를 호출하고, Intlayer가 현재 locale의 텍스트를 반환합니다.

</Question>

</FAQ>

## 추가 자료

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_nextjs_15.md)
