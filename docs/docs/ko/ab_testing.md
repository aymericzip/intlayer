---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B 테스트: feature flags로 하는 콘텐츠 실험"
description: "Intlayer로 콘텐츠 A/B 테스트를 실행하세요. intlayer.config.ts에 실험을 선언하고 React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit 또는 vanilla JS에서 그룹마다 사전 변형을 제공합니다. 깜빡임이나 hydration 불일치가 없습니다."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "규칙의 `experiment`는 기본적으로 실험의 키입니다. 결과는 방문자마다 한 번 집계합니다"
author: aymericzip
---

# Intlayer로 하는 A/B 테스트

Intlayer에서 실험은 [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md)의 규칙입니다. flag가 방문자를 그룹으로 나누고, 각 그룹은 사전의 고유한 변형을 제공할 수 있습니다. 컴포넌트는 평소처럼 콘텐츠를 읽습니다.

> A/B 테스트는 프리뷰 단계입니다. API가 아직 바뀔 수 있습니다.

## 목차

<TOC />

## 작동 방식

<AccordionGroup>
<Accordion header="요청 없이 브라우저에서 배정">

각 방문자는 `INTLAYER_VISITOR` 쿠키에 저장되는 익명 id를 받습니다. 그룹은 이 id와 실험 이름으로 계산됩니다. 서버 호출도, 실험별 저장도 없으며 방문할 때마다 같은 그룹이 유지됩니다. Analytics는 이 id를 노출 및 목표와 함께 전송하므로 각 방문자는 한 번만 집계됩니다. 백엔드는 그 SHA-256 해시만 저장합니다.

</Accordion>
<Accordion header="타입 지원과 번역">

그룹은 타입이 지정된 flag의 값이므로 그룹 이름을 잘못 쓰면 코드의 타입 검사에서 오류가 나며, 설정 검증은 `values`에 없는 규칙 값을 보고합니다. 각 그룹은 사전 변형이 될 수 있으며, 다른 콘텐츠처럼 모든 로케일로 번역됩니다.

</Accordion>
<Accordion header="사용하지 않으면 비용 없음">

실험이 없는 프로젝트에는 이 코드가 전혀 번들되지 않습니다. 실험 하나는 gzip 기준 약 2 KB를 추가합니다.

</Accordion>
</AccordionGroup>

## 설정

<Steps>
<Step number={1} title="실험 선언하기">

그룹을 값으로 갖는 문자열 flag를 선언한 다음 그 위에 실험을 선언합니다. `dictionaries`와 `database`에는 변형이 flag를 따르는 사전과 테이블을 나열합니다.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 기타 설정
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // flag를 따르는 사전
      database: ["blog"], // flag를 따르는 데이터베이스 테이블
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

첫 번째 그룹이 대조군입니다. `weight`가 없으면 그룹들이 방문자를 균등하게 나눕니다.

결과는 실험의 키(`cta-copy`)로 기록됩니다. 다른 이름을 쓰려면 규칙에 `experiment`를 설정하세요. 예를 들어 여러 flag가 같은 분할을 공유할 때 사용합니다.

</Step>
<Step number={2} title="그룹마다 변형 작성하기">

기본 항목은 `"default"` 그룹을 제공합니다. 다른 그룹은 모두 값과 이름이 같은 변형을 읽습니다.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      ko: "무료 체험 시작하기",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      ko: "3자리 남았습니다, 지금 시작하세요",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

변형을 선언하는 방법은 [변형](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dynamic_dictionaries/index.md)을 참고하세요.

`database`에 나열된 테이블도 같은 방식으로 작동합니다. `db.<table>.get()`과 `list()`는 그룹과 이름이 같은 레코드 변형을 반환하고, `"default"`이면 기본 레코드를 반환합니다. 호출에 전달한 `variant`가 항상 우선합니다.

</Step>
<Step number={3} title="콘텐츠 읽기">

컴포넌트에서는 아무것도 바뀌지 않습니다. 각 방문자는 자기 그룹의 변형을 받습니다.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Next.js, Solid, Preact, Angular, Lit, vanilla JS를 포함한 모든 프레임워크 패키지에 똑같이 적용됩니다.

</Step>
</Steps>

## 콘텐츠 대신 코드 테스트하기

그룹이 텍스트가 아니라 동작을 바꾼다면 `dictionaries`를 생략하고 flag를 읽으세요.

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

프레임워크별 예시는 [flag 읽기](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md#flag-읽기)를 참고하세요.

## 참여 대상 선택하기

| 필드         | 효과                                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| `allocation` | 참여하는 방문자의 비율(기본값 100). 나머지는 환경의 값을 받습니다.                                             |
| `arms`       | 비교할 값으로, 각각 선택적으로 `weight`를 가집니다. `[{ weight: 1 }, { weight: 3 }]`은 25 % / 75 %로 나눕니다. |
| `when`       | 실험을 특정 `locales`, `countries`, `urlPatterns`, `devices`로 제한합니다.                                     |

이 필드들은 실험의 `rules`에 있는 `experiment` 유형의 규칙에 속합니다.

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 프랑스 모바일 방문자의 20 %
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

규칙은 순서대로 적용됩니다. 앞에 놓인 `target` 또는 `rollout` 규칙은 해당 방문자를 테스트에서 제외합니다. 모든 규칙은 [타기팅과 실험](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md#타기팅과-실험)을 참고하세요.

## 각 그룹 확인하기

URL로 그룹을 강제할 수 있습니다. 방문이 끝날 때까지 강제된 상태로 유지됩니다.

```
https://example.com/?intlayer_force=cta-copy:urgent
```

여러 flag는 쉼표로 구분합니다: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

[Intlayer 브라우저 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/chrome_extension.md#a/b-테스트)은 실험의 그룹을 나열하고 클릭 한 번으로 하나를 강제합니다.

## 결과 측정하기

[Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md)를 사용하면 페이지 뷰마다 방문자에게 제공된 그룹이 기록됩니다. 방문자가 목표에 도달하는 곳에서 `track()`을 호출하세요.

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

결과는 페이지 조회가 아니라 방문자를 셉니다. 다섯 페이지를 보거나 두 번 클릭한 방문자도 한 번으로 집계됩니다. 목표는 방문자가 목표에 도달하기 전에 참여한 모든 실험에, 어느 페이지에서든 집계됩니다. 강제된 그룹과 실험 밖의 방문자는 제외됩니다. 결과는 대시보드의 실험 페이지에 표시됩니다.

<StudioView page="experiments" />

다른 분석 도구를 사용하려면 `getFlagDecision`으로 그룹을 읽어 이벤트와 함께 보내세요.

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

실험 밖의 방문자에게는 `experiment` 필드가 없고, 강제된 그룹에는 `isForced: true`가 있습니다. 둘 다 결과에서 제외하세요.

## 실행 중인 실험 변경하기

실험의 이름, 그룹, 가중치가 그대로인 한 방문자는 자기 그룹을 유지합니다.

- **`allocation` 높이기**는 이미 실험에 있는 방문자를 유지하면서 새 방문자를 추가합니다.
- **가중치 변경**은 일부 방문자를 다른 그룹으로 옮깁니다.
- **`experiment` 이름 변경**은 모든 그룹을 다시 배정합니다. 처음부터 다시 시작할 때만 하세요.
- **`experiment` 이름이 같고** 그룹도 같은 두 flag는 방문자를 양쪽에서 같은 그룹에 넣습니다. 여러 flag에 걸친 변경을 테스트할 때 사용하세요.

`intlayer.config.ts`에 선언한 실험은 rebuild로 변경됩니다. 대시보드에서 실행한 실험은 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)를 통해 rebuild 없이 앱에 전달되고, 액세스 키가 있는 다음 `intlayer build`에도 포함됩니다.

처음부터 다시 집계하려면 프로젝트 관리자가 **설정** 탭 하단의 **데이터 삭제**를 클릭하면 됩니다. 실험 키를 사용하는 모든 환경의 참가자와 전환이 삭제되며 되돌릴 수 없습니다.

## 실험 종료하기

1. flag의 `default`를 이긴 값으로 설정합니다(Studio나 `flags.json`에 설정한 값이 우선하므로 그곳도 업데이트하세요). 테스트 밖의 모든 방문자가 이 값을 받습니다.
2. `experiments`에서 실험을 제거합니다. 이제 모든 방문자가 이긴 값을 받습니다.
3. 배포한 뒤에는 이긴 콘텐츠를 사전의 기본 항목으로 옮기고, 다른 변형을 삭제한 다음 flag를 제거합니다.

## 서버 사이드 렌더링

서버는 아직 방문자를 모릅니다. 서버가 환경의 값을 렌더링하고 브라우저가 같은 출력으로 hydration한 직후에 방문자의 그룹이 적용됩니다. 싱글 페이지 앱은 첫 렌더링부터 올바른 그룹을 표시합니다.

서버에서 방문자의 그룹을 읽으려면(`getFlag`, server components) 요청을 보낸 사람이 누구인지 Intlayer에 알려 주세요. client components는 hydration 전까지 환경의 값을 렌더링합니다. [서버 사이드 렌더링](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/feature_flags.md#서버-사이드-렌더링)을 참고하세요.

## FAQ

<FAQ>

<Question title="방문자가 자기 그룹보다 대조군을 먼저 보나요?">

싱글 페이지 앱에서는 아닙니다. 첫 렌더링 전에 그룹을 알 수 있습니다. 서버 사이드 렌더링에서 client components는 hydration 전까지 환경의 값을 렌더링합니다. `setFlagContextResolver`로 방문자를 제공하면 서버에서의 읽기는 방문자의 그룹을 받습니다.

</Question>
<Question title="쿠키를 지우면 어떻게 되나요?">

방문자는 새 id를 받으므로 다른 그룹에 들어갈 수 있습니다. 브라우저나 기기가 다를 때도 마찬가지입니다.

</Question>
<Question title="여러 실험을 동시에 실행할 수 있나요?">

네. 각 실험은 방문자를 독립적으로 나누므로 한 실험의 그룹으로 다른 실험의 그룹을 알 수 없습니다.

</Question>
<Question title="Studio에서 실험을 시작하거나 중지할 수 있나요?">

네, 대시보드의 **A/B 테스트** 페이지에서 할 수 있습니다. 앱은 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)(`intlayer live`)를 통해 rebuild 없이 변경 사항을 받습니다. 대시보드 실험은 `intlayer.config.ts`의 규칙보다 먼저 적용됩니다. `intlayer live`가 없으면 액세스 키가 있는 다음 `intlayer build`에서 반영됩니다.

</Question>
<Question title="클릭 대신 페이지를 목표로 할 수 있나요?">

네. 대시보드에서 **page** 목표를 선택하고 `/thank-you`나 `/checkout/*` 같은 경로를 입력하세요. 일치하는 페이지를 볼 때마다 `track()` 호출 없이 방문자의 그룹에 집계됩니다.

</Question>
<Question title="목표는 어떻게 측정하나요?">

`useTracker()`의 `track("goal")`을 호출하세요. Intlayer는 방문자가 참여한 실행 중인 모든 실험의 그룹에 목표를 집계합니다. [목표 추적](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/analytics.md#목표-추적)을 참고하세요.

</Question>

</FAQ>
